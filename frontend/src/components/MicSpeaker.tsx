import { useRef, useState } from "react";
import { Mic, MicOff, Sparkles, X } from "lucide-react";

import { motion } from "framer-motion";

/* import { type Variants } from "framer-motion"; */
type Props = {
  onClose: () => void;
};
/* const micSpeakerAnimation: Variants = {

  offsrceen:{
    scale:0.70
  },
  onscreen:{
    scale:1.2,
    transition:{
      duration:0.8,
      ease:"easeInOut",
    repeat:Infinity
    }
  }
} */
const MicSpeaker = ({ onClose }: Props) => {
  const [listening, setListening] = useState(false);
  const wsRef = useRef<WebSocket | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
 const MediaRecorderRef = useRef<MediaRecorder | null>(null)
 const [buttonListening,setButtonListening] = useState(true)
const audioRef = useRef<HTMLAudioElement | null>(null);
const mediaSourceRef = useRef<MediaSource | null>(null);
const sourceBufferRef = useRef<SourceBuffer | null>(null);
const audioQueueRef = useRef<ArrayBuffer[]>([]);
const fallbackAudioChunksRef = useRef<BlobPart[]>([]);
const audioUrlRef = useRef<string | null>(null);
const streamingAudioRef = useRef(false);
const audioEndedRef = useRef(false);
const playbackStartedRef = useRef(false);

const cleanupAudio = () => {
  if (audioRef.current) {
    audioRef.current.pause();
    audioRef.current.removeAttribute("src");
    audioRef.current.load();
    audioRef.current = null;
  }
  if (audioUrlRef.current) {
    URL.revokeObjectURL(audioUrlRef.current);
    audioUrlRef.current = null;
  }
  mediaSourceRef.current = null;
  sourceBufferRef.current = null;
  audioQueueRef.current = [];
  fallbackAudioChunksRef.current = [];
  streamingAudioRef.current = false;
  audioEndedRef.current = false;
  playbackStartedRef.current = false;
};

const appendNextAudioChunk = () => {
  const sourceBuffer = sourceBufferRef.current;
  const mediaSource = mediaSourceRef.current;
  if (!sourceBuffer || sourceBuffer.updating) return;

  const chunk = audioQueueRef.current.shift();
  if (chunk) {
    try {
      sourceBuffer.appendBuffer(new Uint8Array(chunk));
      if (!playbackStartedRef.current && audioRef.current) {
        playbackStartedRef.current = true;
        void audioRef.current.play().catch((error) => {
          console.error("Unable to play streamed audio:", error);
        });
      }
    } catch (error) {
      console.error("Unable to append streamed audio:", error);
    }
    return;
  }

  if (
    audioEndedRef.current &&
    mediaSource?.readyState === "open"
  ) {
    mediaSource.endOfStream();
  }
};

const startAudioStream = () => {
  cleanupAudio();
  const audio = new Audio();
  audio.preload = "auto";
  audioRef.current = audio;
  audio.onended = () => {
    if (audioRef.current === audio) cleanupAudio();
  };
  audio.onerror = () => console.error("Browser audio error:", audio.error);

  streamingAudioRef.current =
    typeof MediaSource !== "undefined" &&
    MediaSource.isTypeSupported("audio/mpeg");
  if (!streamingAudioRef.current) return;

  const mediaSource = new MediaSource();
  mediaSourceRef.current = mediaSource;
  const url = URL.createObjectURL(mediaSource);
  audioUrlRef.current = url;
  audio.src = url;
  mediaSource.addEventListener("sourceopen", () => {
    if (mediaSourceRef.current !== mediaSource) return;
    try {
      const sourceBuffer = mediaSource.addSourceBuffer("audio/mpeg");
      sourceBufferRef.current = sourceBuffer;
      sourceBuffer.addEventListener("updateend", appendNextAudioChunk);
      appendNextAudioChunk();
    } catch (error) {
      console.error("Unable to initialize streamed audio playback:", error);
    }
  });
};

const finishAudioStream = () => {
  audioEndedRef.current = true;
  if (streamingAudioRef.current) {
    appendNextAudioChunk();
    return;
  }

  if (fallbackAudioChunksRef.current.length === 0) return;
  const audio = audioRef.current;
  if (!audio) return;
  const blob = new Blob(fallbackAudioChunksRef.current, { type: "audio/mpeg" });
  const url = URL.createObjectURL(blob);
  audioUrlRef.current = url;
  audio.src = url;
  void audio.play().catch((error) => {
    console.error("Unable to play received audio:", error);
  });
};

const startConversation = async () => {
  if (wsRef.current?.readyState === WebSocket.OPEN) {
    console.log("websocket is already connected");
    return;
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
      },
    });

    streamRef.current = stream;

    console.log("stream data:", stream);
const wsUrl = import.meta.env.VITE_URL_WS
if(wsUrl!) console.log("wsurl is undefined") 
    const ws = new WebSocket(`${wsUrl}`);

    wsRef.current = ws;

    ws.binaryType = "arraybuffer";

    setListening(true);
    setButtonListening(false);



    ws.onopen = () => {
      console.log("connected websocket");
      //sending the user information
       ws.send(JSON.stringify({
        type:"user_info",
        sessionId:sessionStorage.getItem("sessionId"),
        name: sessionStorage.getItem("user_name"),
        phoneNumber: sessionStorage.getItem("phone_number")

        
      })) 
      const recorder = new MediaRecorder(stream, {
        mimeType: "audio/webm",
      });

      MediaRecorderRef.current = recorder;

      recorder.ondataavailable = async (event) => {
        if (
          event.data.size > 0 &&
          ws.readyState === WebSocket.OPEN
        ) {
          const arraybuffer =
            await event.data.arrayBuffer();

          console.log(
            "Sending microphone:",
            arraybuffer.byteLength,
            "bytes"
          );

          ws.send(arraybuffer);
        }
      };

      recorder.start(1000);
    };




    ws.onmessage = (event) => {
      if (typeof event.data === "string") {
        try {
          const message = JSON.parse(event.data);

          console.log("Control message:", message);

          if (message.type === "stop_audio") {
            cleanupAudio();
          } else if (message.type === "audio_start") {
            startAudioStream();
          } else if (message.type === "audio_end") {
            finishAudioStream();
          }

        } catch (error) {
          console.error(
            "Invalid websocket message:",
            error
          );
        }

        return;
      }
      if (event.data instanceof ArrayBuffer) {
        if (streamingAudioRef.current) {
          audioQueueRef.current.push(event.data);
          appendNextAudioChunk();
        } else {
          fallbackAudioChunksRef.current.push(event.data);
        }
      }
    };


    ws.onerror = (error) => {
      console.error(
        "WebSocket error:",
        error
      );
    };



    ws.onclose = () => {
      console.log(
        "WebSocket closed"
      );
      cleanupAudio();
    };

  } catch (error) {
    console.error(
      "Error at start button:",
      error
    );
  }
};


const stopConversation = () => {
  try {
    cleanupAudio();
    // Stop microphone recorder
    MediaRecorderRef.current?.stop();
    // Clse WebSocket
    wsRef.current?.close();

    // Stop microphone
    streamRef.current
      ?.getTracks()
      .forEach((track) => track.stop());

    // Clear refs
    MediaRecorderRef.current = null;
    wsRef.current = null;
    streamRef.current = null;

    setListening(false);
    setButtonListening(true);

    console.log("button stopped");

  } catch (error) {
    console.log(
      "error at stop button:",
      error
    );
  }
};
 
  return (
  <div className="fixed inset-0 z-[120] flex items-center justify-center overflow-y-auto bg-black/75 px-4 py-6 backdrop-blur-md">
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-32 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-pink-500/20 blur-3xl" />
      <div className="absolute -bottom-40 -right-24 h-80 w-80 rounded-full bg-rose-500/10 blur-3xl" />
    </div>

    <section
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-assistant-title"
      className="relative my-auto w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 text-white shadow-2xl shadow-pink-950/40 sm:p-8"
    >
      <button
        type="button"
        aria-label="Close voice assistant"
        onClick={() => {
          stopConversation();
          onClose();
        }}
        className="absolute right-4 top-4 rounded-full border border-white/10 bg-white/5 p-2 text-slate-300 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-400"
      >
        <X size={18} />
      </button>

      <div className="flex flex-col items-center text-center">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-pink-400/20 bg-pink-400/10 px-3 py-1.5 text-xs font-semibold tracking-wide text-pink-200">
          <Sparkles size={14} className="text-pink-300" />
          Green Valley AI Assitant
        </div>

        <h2 id="voice-assistant-title" className="text-2xl font-semibold tracking-tight sm:text-3xl">
          Your property, in conversation
        </h2>
        <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
          Speak naturally with your AI real estate assistant about what you are looking for.
        </p>

        <div className="relative my-8 flex h-28 w-28 items-center justify-center">
          {listening && (
            <span className="absolute inset-0 animate-ping rounded-full bg-pink-500/20" />
          )}
          <div className={`relative flex h-24 w-24 items-center justify-center rounded-full border border-white/10 shadow-lg ${
            listening
              ? "bg-gradient-to-br from-pink-500 to-rose-600 shadow-pink-500/30"
              : "bg-slate-800 shadow-black/30"
          }`}>
            {listening ? <Mic size={32} /> : <MicOff size={32} className="text-slate-300" />}
          </div>
        </div>

        <div aria-live="polite" className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${listening ? "animate-pulse bg-emerald-400" : "bg-slate-500"}`} />
          <p className="text-sm font-semibold text-slate-200">
            {listening ? "Listening" : "Ready when you are"}
          </p>
        </div>
        <p className="mt-2 text-xs leading-5 text-slate-500">
          {listening ? "You can speak naturally. Select stop when you are finished." : "Select start to begin your voice consultation."}
        </p>

        {buttonListening ? (
          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startConversation}
            className="mt-7 w-full rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 px-6 py-3 font-semibold text-white shadow-lg shadow-pink-950/30 transition hover:brightness-110 focus:outline-none focus-visible:ring-2 focus-visible:ring-pink-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Start conversation
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileHover={{ y: -2, scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={stopConversation}
            className="mt-7 w-full rounded-xl border border-rose-400/30 bg-rose-500/10 px-6 py-3 font-semibold text-rose-200 transition hover:bg-rose-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-300 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
          >
            Stop conversation
          </motion.button>
        )}
      </div>
    </section>
  </div>
  );
}

export default MicSpeaker;