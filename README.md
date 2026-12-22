<img width="63" height="150" alt="Voiceassitant-arch" src="https://github.com/user-attachments/assets/990c9f69-0665-4151-b2a5-59d428accef2" /># Green Valley Residency — AI Real Estate Voice Assistant

A full-stack, voice-first real-estate consultation prototype. Visitors submit their contact details and then speak naturally with an AI assistant about Green Valley Residency.

**Project status:** Active portfolio project. Core voice, agent-routing, retrieval, and memory components are present in the repository. Some URLs and file paths are still local-development configuration; see the setup and limitations sections.

## 🚀 Live Demo
 Before accessing the live application

This project is deployed using Render's free-tier hosting. Backend services may become inactive after a period of inactivity.

Before testing the live application:

Open the [Express Backend Health Check](https://backend-voiceassistant.onrender.com/health).

Open the [FastAPI AI Service Health Check](https://voiceassitant-agent.onrender.com/health).


Allow the services some time to start.

Once the services are active, open the voice assistant Agent Frontend.
Open the [voice assistant](https://voice-assitant-eight.vercel.app/)

## Demo vedio




https://github.com/user-attachments/assets/2952ab37-bf3d-4aa1-8667-692d1f7e3fb1


## Problem Statement

Property discovery commonly depends on static brochures, repetitive enquiry forms, and human follow-ups. A brochure may contain answers about unit types, amenities, location, and project details, but visitors must search it manually. A basic lead form captures contact information without helping the visitor explore the property. Text chat can help, but it does not provide the convenience of a natural spoken conversation.

The challenge is to build an interactive property assistant that can capture a lead, understand spoken questions, answer from project-specific material, maintain context across follow-up questions, and respond with speech in near real time.

## Solution

This project connects a lead-capture workflow with a real-time AI voice experience:

- A React interface collects visitor details and provides microphone, listening, playback, and stop controls.
- An Express API validates enquiry data and creates a visitor/session record in MongoDB.
- A FastAPI service manages the WebSocket audio conversation.
- Deepgram converts microphone audio into text and generates spoken responses.
- LangGraph classifies the user's intent and routes general conversation or property questions to the appropriate node.
- LlamaIndex retrieves relevant information from the Green Valley Residency brochure, grounding property responses in a project document.
- Upstash Redis stores a bounded recent conversation history for session continuity.

## User Journey and Workflow

### 1. Enquiry and session setup
1. Visitor enters a name and phone number in the React form.
2. The frontend submits the data to Express.
3. Zod validates the payload; the service checks for an existing phone number.
4. MongoDB stores the visitor record with a generated session ID.
5. The API returns the session details; the frontend stores them in session storage and opens the assistant interface.

### 2. Voice connection
1. Visitor clicks **Start conversation** and grants microphone access.
2. The browser opens a WebSocket connection to FastAPI at the /ws endpoint.
3. The frontend sends a user_info message containing the session ID and visitor metadata.
4. MediaRecorder captures audio and sends audio chunks over the WebSocket.

### 3. Speech-to-text
1. FastAPI forwards audio chunks to Deepgram's streaming STT connection.
2. Deepgram Nova-3 transcribes speech.
3. Finalized transcripts enter an asynchronous queue for processing.

### 4. Intent-aware agent workflow
LangGraph begins with an intent-classification node. The current graph routes:
- General conversation, greetings, and small talk to the general-chat node.
- Green Valley Residency questions (such as property, unit types, location, and availability) to the property retrieval node.

This explicit routing keeps domain-specific behavior separate and provides a foundation for adding more intents later.

### 5. Retrieval-augmented property response
1. The transcript becomes a retrieval query.
2. LlamaIndex searches the indexed residency brochure for relevant passages.
3. Retrieved context and recent conversation history are added to the property prompt.
4. The Groq-hosted language model generates the answer using that context.

RAG is used because property details should be based on the project's source material, not simply on a language model's general knowledge.

### 6. Conversation memory
Messages are stored in Upstash Redis under a session-specific key. The implementation retrieves a limited recent history and refreshes a TTL (currently 30 minutes), allowing follow-up questions while keeping context bounded.

### 7. Text-to-speech and streamed playback
1. The agent produces a text response.
2. FastAPI sends an audio_start control event.
3. Deepgram Aura-2 Athena generates MP3 audio chunks.
4. The backend streams chunks as binary WebSocket messages.
5. The frontend queues and plays the chunks using Media Source Extensions where supported, with a Blob fallback.
6. An audio_end event signals completion.

### 8. Interruption and cleanup
When the visitor begins speaking during a response, the STT callback can cancel the active agent/TTS task and notify the frontend to stop playback. Stopping or closing the session also releases the recorder, microphone tracks, WebSocket, audio resources, and Deepgram connection.

## Architecture
![Uploading Vo<svg id="export-svg" width="100%" xmlns="http://www.w3.org/2000/svg" class="flowchart" style="max-width: 537.26px; background: rgb(35, 32, 48);" viewBox="4 4 537.2603759765625 1286" role="graphics-document document" aria-roledescription="flowchart-v2"><style xmlns="http://www.w3.org/1999/xhtml">p {margin: 0;}</style><style>#export-svg{font-family:"trebuchet ms",verdana,arial,sans-serif;font-size:16px;fill:#ccc;}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#export-svg .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#export-svg .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#export-svg .error-icon{fill:#a44141;}#export-svg .error-text{fill:#ddd;stroke:#ddd;}#export-svg .edge-thickness-normal{stroke-width:1px;}#export-svg .edge-thickness-thick{stroke-width:3.5px;}#export-svg .edge-pattern-solid{stroke-dasharray:0;}#export-svg .edge-thickness-invisible{stroke-width:0;fill:none;}#export-svg .edge-pattern-dashed{stroke-dasharray:3;}#export-svg .edge-pattern-dotted{stroke-dasharray:2;}#export-svg .marker{fill:lightgrey;stroke:lightgrey;}#export-svg .marker.cross{stroke:lightgrey;}#export-svg svg{font-family:"trebuchet ms",verdana,arial,sans-serif;font-size:16px;}#export-svg p{margin:0;}#export-svg .label{font-family:"trebuchet ms",verdana,arial,sans-serif;color:#ccc;}#export-svg .cluster-label text{fill:#F9FFFE;}#export-svg .cluster-label span{color:#F9FFFE;}#export-svg .cluster-label span p{background-color:transparent;}#export-svg .label text,#export-svg span{fill:#ccc;color:#ccc;}#export-svg .node rect,#export-svg .node circle,#export-svg .node ellipse,#export-svg .node polygon,#export-svg .node path{fill:#1f2020;stroke:#ccc;stroke-width:1px;}#export-svg .rough-node .label text,#export-svg .node .label text,#export-svg .image-shape .label,#export-svg .icon-shape .label{text-anchor:middle;}#export-svg .node .katex path{fill:#000;stroke:#000;stroke-width:1px;}#export-svg .rough-node .label,#export-svg .node .label,#export-svg .image-shape .label,#export-svg .icon-shape .label{text-align:center;}#export-svg .node.clickable{cursor:pointer;}#export-svg .root .anchor path{fill:lightgrey!important;stroke-width:0;stroke:lightgrey;}#export-svg .arrowheadPath{fill:lightgrey;}#export-svg .edgePaths .path{stroke:lightgrey;stroke-width:1px;}#export-svg .flowchart-link{stroke:lightgrey;fill:none;}#export-svg .edgeLabel{background-color:hsl(0, 0%, 34.4117647059%);text-align:center;}#export-svg .edgeLabel p{background-color:hsl(0, 0%, 34.4117647059%);}#export-svg .edgeLabel rect{opacity:0.5;background-color:hsl(0, 0%, 34.4117647059%);fill:hsl(0, 0%, 34.4117647059%);}#export-svg .labelBkg{background-color:rgba(87.75, 87.75, 87.75, 0.5);}#export-svg .cluster rect{fill:hsl(180, 1.5873015873%, 28.3529411765%);stroke:rgba(255, 255, 255, 0.25);stroke-width:1px;}#export-svg .cluster text{fill:#F9FFFE;}#export-svg .cluster span{color:#F9FFFE;}#export-svg .node .collapsed-indicator{fill:rgba(255, 255, 255, 0.25);stroke:none;opacity:0.6;}#export-svg .node .collapsed-separator{stroke:rgba(255, 255, 255, 0.25);stroke-width:0.75px;}#export-svg div.mermaidTooltip{position:absolute;text-align:center;max-width:200px;padding:2px;font-family:"trebuchet ms",verdana,arial,sans-serif;font-size:12px;background:hsl(20, 1.5873015873%, 12.3529411765%);border:1px solid rgba(255, 255, 255, 0.25);border-radius:2px;pointer-events:none;z-index:100;}#export-svg .flowchartTitleText{text-anchor:middle;font-size:18px;fill:#ccc;}#export-svg rect.text{fill:none;stroke-width:0;}#export-svg .icon-shape,#export-svg .image-shape{background-color:hsl(0, 0%, 34.4117647059%);text-align:center;}#export-svg .icon-shape p,#export-svg .image-shape p{background-color:hsl(0, 0%, 34.4117647059%);padding:2px;}#export-svg .icon-shape .label rect,#export-svg .image-shape .label rect{opacity:0.5;background-color:hsl(0, 0%, 34.4117647059%);fill:hsl(0, 0%, 34.4117647059%);}#export-svg .label-icon{display:inline-block;height:1em;overflow:visible;vertical-align:-0.125em;}#export-svg .node .label-icon path{fill:currentColor;stroke:revert;stroke-width:revert;}#export-svg .node .neo-node{stroke:#ccc;}#export-svg [data-look="neo"].node rect,#export-svg [data-look="neo"].cluster rect,#export-svg [data-look="neo"].node polygon{stroke:url(#export-svg-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#export-svg [data-look="neo"].swimlane.cluster rect{filter:none;}#export-svg [data-look="neo"].node path{stroke:url(#export-svg-gradient);stroke-width:1px;}#export-svg [data-look="neo"].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#export-svg [data-look="neo"].node .neo-line path{stroke:#ccc;filter:none;}#export-svg [data-look="neo"].node circle{stroke:url(#export-svg-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#export-svg [data-look="neo"].node circle .state-start{fill:#000000;}#export-svg [data-look="neo"].icon-shape .icon{fill:url(#export-svg-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#export-svg [data-look="neo"].icon-shape .icon-neo path{stroke:url(#export-svg-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#export-svg :root{--mermaid-font-family:"trebuchet ms",verdana,arial,sans-serif;}</style><g><marker id="export-svg_flowchart-v2-pointEnd" class="marker flowchart-v2" viewBox="0 0 11.5 14" refX="7.75" refY="7" markerUnits="userSpaceOnUse" markerWidth="10.5" markerHeight="14" orient="auto"><path d="M 0 0 L 11.5 7 L 0 14 z" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-pointStart" class="marker flowchart-v2" viewBox="0 0 11.5 14" refX="4" refY="7" markerUnits="userSpaceOnUse" markerWidth="11.5" markerHeight="14" orient="auto"><polygon points="0,7 11.5,14 11.5,0" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-pointEnd-margin" class="marker flowchart-v2" viewBox="0 0 11.5 14" refX="11.5" refY="7" markerUnits="userSpaceOnUse" markerWidth="10.5" markerHeight="14" orient="auto"><path d="M 0 0 L 11.5 7 L 0 14 z" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-pointStart-margin" class="marker flowchart-v2" viewBox="0 0 11.5 14" refX="1" refY="7" markerUnits="userSpaceOnUse" markerWidth="11.5" markerHeight="14" orient="auto"><polygon points="0,7 11.5,14 11.5,0" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-circleEnd" class="marker flowchart-v2" viewBox="0 0 10 10" refY="5" refX="10.75" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><circle cx="5" cy="5" r="5" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-circleStart" class="marker flowchart-v2" viewBox="0 0 10 10" refX="0" refY="5" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><circle cx="5" cy="5" r="5" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-circleEnd-margin" class="marker flowchart-v2" viewBox="0 0 10 10" refY="5" refX="12.25" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><circle cx="5" cy="5" r="5" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-circleStart-margin" class="marker flowchart-v2" viewBox="0 0 10 10" refX="-2" refY="5" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto"><circle cx="5" cy="5" r="5" class="arrowMarkerPath" style="stroke-width: 0; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-crossEnd" class="marker cross flowchart-v2" viewBox="0 0 15 15" refX="17.7" refY="7.5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M 1,1 L 14,14 M 1,14 L 14,1" class="arrowMarkerPath" style="stroke-width: 2.5;"/></marker><marker id="export-svg_flowchart-v2-crossStart" class="marker cross flowchart-v2" viewBox="0 0 15 15" refX="-3.5" refY="7.5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M 1,1 L 14,14 M 1,14 L 14,1" class="arrowMarkerPath" style="stroke-width: 2.5; stroke-dasharray: 1, 0;"/></marker><marker id="export-svg_flowchart-v2-crossEnd-margin" class="marker cross flowchart-v2" viewBox="0 0 15 15" refX="17.7" refY="7.5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M 1,1 L 14,14 M 1,14 L 14,1" class="arrowMarkerPath" style="stroke-width: 2.5;"/></marker><marker id="export-svg_flowchart-v2-crossStart-margin" class="marker cross flowchart-v2" viewBox="0 0 15 15" refX="-3.5" refY="7.5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto"><path d="M 1,1 L 14,14 M 1,14 L 14,1" class="arrowMarkerPath" style="stroke-width: 2.5; stroke-dasharray: 1, 0;"/></marker><g class="root"><g class="clusters"/><g class="edges edgePaths"><path d="M294.6666666666667,590L294.6666666666667,602.9289321881345Q294.6666666666667,610 287.5955988548012,610L92.27523295265323,610Q85.20416514078775,610 85.20416514078775,617.0710678118655L85.20416514078775,710.9289321881345Q85.20416514078775,718 92.27523295265323,718L140.1164321881345,718Q147.18749999999997,718 147.18749999999997,725.0710678118655L147.18749999999997,750" id="export-svg-L_A_B_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_A_B_0" data-points="W3sieCI6Mjk0LjY2NjY2NjY2NjY2NjcsInkiOjU5MH0seyJ4IjoyOTQuNjY2NjY2NjY2NjY2NywieSI6NjEwfSx7IngiOjg1LjIwNDE2NTE0MDc4Nzc1LCJ5Ijo2MTB9LHsieCI6ODUuMjA0MTY1MTQwNzg3NzUsInkiOjcxOH0seyJ4IjoxNDcuMTg3NDk5OTk5OTk5OTcsInkiOjcxOH0seyJ4IjoxNDcuMTg3NDk5OTk5OTk5OTcsInkiOjc1NH1d" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M173.85416666666663,808L173.85416666666663,876" id="export-svg-L_B_C_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_B_C_0" data-points="W3sieCI6MTczLjg1NDE2NjY2NjY2NjYzLCJ5Ijo4MDh9LHsieCI6MTczLjg1NDE2NjY2NjY2NjYzLCJ5Ijo4ODB9XQ==" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M200.52083333333331,754L200.52083333333331,725.0710678118655Q200.52083333333331,718 207.5919011451988,718L260.5226821881345,718Q267.59375,718 267.59375,710.9289321881345L267.59375,637.0710678118655Q267.59375,630 274.6648178118655,630L327.5955988548012,630Q334.6666666666667,630 334.6666666666667,622.9289321881345L334.6666666666667,594" id="export-svg-L_B_A_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_B_A_0" data-points="W3sieCI6MjAwLjUyMDgzMzMzMzMzMzMxLCJ5Ijo3NTR9LHsieCI6MjAwLjUyMDgzMzMzMzMzMzMxLCJ5Ijo3MTh9LHsieCI6MjY3LjU5Mzc1LCJ5Ijo3MTh9LHsieCI6MjY3LjU5Mzc1LCJ5Ijo2MzB9LHsieCI6MzM0LjY2NjY2NjY2NjY2NjcsInkiOjYzMH0seyJ4IjozMzQuNjY2NjY2NjY2NjY2NywieSI6NTkwfV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M374.6666666666667,590L374.6666666666667,602.9289321881345Q374.6666666666667,610 381.73773447853216,610L436.18934885480115,610Q443.26041666666663,610 443.26041666666663,617.0710678118655L443.26041666666663,734" id="export-svg-L_A_D_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_A_D_0" data-points="W3sieCI6Mzc0LjY2NjY2NjY2NjY2NjcsInkiOjU5MH0seyJ4IjozNzQuNjY2NjY2NjY2NjY2NywieSI6NjEwfSx7IngiOjQ0My4yNjA0MTY2NjY2NjY2MywieSI6NjEwfSx7IngiOjQ0My4yNjA0MTY2NjY2NjY2MywieSI6NzM4fV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M443.26041666666663,840L443.26041666666663,1018" id="export-svg-L_D_E_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_D_E_0" data-points="W3sieCI6NDQzLjI2MDQxNjY2NjY2NjYzLCJ5Ijo4NDB9LHsieCI6NDQzLjI2MDQxNjY2NjY2NjYzLCJ5IjoxMDIyfV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M443.26041666666663,1100L443.26041666666663,1176.9289321881345Q443.26041666666663,1184 436.18934885480115,1184L252.4981511451988,1184Q245.42708333333331,1184 245.42708333333331,1191.0710678118655L245.42708333333331,1200" id="export-svg-L_E_F_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_E_F_0" data-points="W3sieCI6NDQzLjI2MDQxNjY2NjY2NjYzLCJ5IjoxMTAwfSx7IngiOjQ0My4yNjA0MTY2NjY2NjY2MywieSI6MTE4NH0seyJ4IjoyNDUuNDI3MDgzMzMzMzMzMzEsInkiOjExODR9LHsieCI6MjQ1LjQyNzA4MzMzMzMzMzMxLCJ5IjoxMjA0fV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M192.09374999999997,1204L192.09374999999997,1191.0710678118655Q192.09374999999997,1184 185.0226821881345,1184L19.071067811865476,1184Q12,1184 12,1176.9289321881345L12,1152L12,1061L12,931L12,789L12,674L12,563L12,484L12,405L12,311L12,251.07106781186548Q12,244 19.071067811865476,244L72.09559885480118,244Q79.16666666666666,244 79.16666666666666,236.92893218813452L79.16666666666666,228" id="export-svg-L_F_Agent_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_F_Agent_0" data-points="W3sieCI6MTkyLjA5Mzc0OTk5OTk5OTk3LCJ5IjoxMjA0fSx7IngiOjE5Mi4wOTM3NDk5OTk5OTk5NywieSI6MTE4NH0seyJ4IjoxMiwieSI6MTE4NH0seyJ4IjoxMiwieSI6MTE1Mn0seyJ4IjoxMiwieSI6MTA2MX0seyJ4IjoxMiwieSI6OTMxfSx7IngiOjEyLCJ5Ijo3ODl9LHsieCI6MTIsInkiOjY3NH0seyJ4IjoxMiwieSI6NTYzfSx7IngiOjEyLCJ5Ijo0ODR9LHsieCI6MTIsInkiOjQwNX0seyJ4IjoxMiwieSI6MzExfSx7IngiOjEyLCJ5IjoyNDR9LHsieCI6NzkuMTY2NjY2NjY2NjY2NjYsInkiOjI0NH0seyJ4Ijo3OS4xNjY2NjY2NjY2NjY2NiwieSI6MjI0fV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M119.16666666666666,70L119.16666666666666,166" id="export-svg-L_Redis_Agent_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_Redis_Agent_0" data-points="W3sieCI6MTE5LjE2NjY2NjY2NjY2NjY2LCJ5Ijo2Nn0seyJ4IjoxMTkuMTY2NjY2NjY2NjY2NjYsInkiOjE3MH1d" data-look="classic" marker-start="url(#export-svg_flowchart-v2-pointStart)" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M119.16666666666666,228L119.16666666666666,256.9289321881345Q119.16666666666666,264 126.23773447853213,264L147.59559885480118,264Q154.66666666666666,264 154.66666666666666,271.0710678118655L154.66666666666666,280" id="export-svg-L_Agent_Groq_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_Agent_Groq_0" data-points="W3sieCI6MTE5LjE2NjY2NjY2NjY2NjY2LCJ5IjoyMjR9LHsieCI6MTE5LjE2NjY2NjY2NjY2NjY2LCJ5IjoyNjR9LHsieCI6MTU0LjY2NjY2NjY2NjY2NjY2LCJ5IjoyNjR9LHsieCI6MTU0LjY2NjY2NjY2NjY2NjY2LCJ5IjoyODR9XQ==" data-look="classic" marker-start="url(#export-svg_flowchart-v2-pointStart)" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M159.16666666666666,224L159.16666666666666,236.92893218813452Q159.16666666666666,244 166.23773447853213,244L327.5955988548012,244Q334.6666666666667,244 334.6666666666667,251.07106781186548L334.6666666666667,374" id="export-svg-L_Agent_DeepGramTTS_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_Agent_DeepGramTTS_0" data-points="W3sieCI6MTU5LjE2NjY2NjY2NjY2NjY2LCJ5IjoyMjR9LHsieCI6MTU5LjE2NjY2NjY2NjY2NjY2LCJ5IjoyNDR9LHsieCI6MzM0LjY2NjY2NjY2NjY2NjcsInkiOjI0NH0seyJ4IjozMzQuNjY2NjY2NjY2NjY2NywieSI6Mzc4fV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/><path d="M334.6666666666667,432L334.6666666666667,532" id="export-svg-L_DeepGramTTS_A_0" class="edge-thickness-normal edge-pattern-solid edge-thickness-normal edge-pattern-solid flowchart-link" style=";" data-edge="true" data-et="edge" data-id="L_DeepGramTTS_A_0" data-points="W3sieCI6MzM0LjY2NjY2NjY2NjY2NjcsInkiOjQzMn0seyJ4IjozMzQuNjY2NjY2NjY2NjY2NywieSI6NTM2fV0=" data-look="classic" marker-end="url(#export-svg_flowchart-v2-pointEnd)"/></g><g class="edgeLabels"><g class="edgeLabel" transform="translate(84.79791514078775, 674)"><g class="label" data-id="L_A_B_0" transform="translate(-39.59375, -12)"><foreignObject width="79.1875" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>HTTP POST</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(267.59375, 674)"><g class="label" data-id="L_B_A_0" transform="translate(-100, -24)"><foreignObject width="200" height="48"><div style="display: table; white-space: break-spaces; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center; width: 200px;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>Return session ID and details</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(443.09791819254554, 674)"><g class="label" data-id="L_A_D_0" transform="translate(-37.837501525878906, -12)"><foreignObject width="75.67500305175781" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>websocket</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(442.85416666666663, 931)"><g class="label" data-id="L_D_E_0" transform="translate(-57.09375, -12)"><foreignObject width="114.1875" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>audio transcript</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(442.8354174296061, 1152)"><g class="label" data-id="L_E_F_0" transform="translate(-35.07500076293945, -12)"><foreignObject width="70.1500015258789" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>transcript</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(119.14792124430338, 118)"><g class="label" data-id="L_Redis_Agent_0" transform="translate(-76.98125457763672, -12)"><foreignObject width="153.96250915527344" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>conversation memory</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(334.4479166666667, 311)"><g class="label" data-id="L_Agent_DeepGramTTS_0" transform="translate(-49.78125, -12)"><foreignObject width="99.5625" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>Response text</p></span></div></foreignObject></g></g><g class="edgeLabel" transform="translate(334.59166590372723, 484)"><g class="label" data-id="L_DeepGramTTS_A_0" transform="translate(-36.42499923706055, -12)"><foreignObject width="72.8499984741211" height="24"><div style="display: table-cell; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 200px; text-align: center;" xmlns="http://www.w3.org/1999/xhtml" class="labelBkg"><span class="edgeLabel"><p>MP3 Audio</p></span></div></foreignObject></g></g></g><g class="nodes"><g class="node default" id="export-svg-flowchart-A-0" data-look="classic" data-id="A" data-node="true" data-et="node" transform="translate(334.6666666666667, 563)"><rect class="basic label-container" style="" data-id="A" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>React frontend</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-B-1" data-look="classic" data-id="B" data-node="true" data-et="node" transform="translate(173.85416666666663, 781)"><rect class="basic label-container" style="" data-id="B" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Express Backend</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-C-3" data-look="classic" data-id="C" data-node="true" data-et="node" transform="translate(173.85416666666663, 931)"><rect class="basic label-container" style="" data-id="C" x="-91.07500076293945" y="-51" width="182.1500015258789" height="102" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-61.07500076293945, -36)"><rect/><foreignObject width="122.1500015258789" height="72"><div style="display: table; white-space: break-spaces; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Formdata collection(Name ,PhoneNumber)</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-D-7" data-look="classic" data-id="D" data-node="true" data-et="node" transform="translate(443.26041666666663, 789)"><rect class="basic label-container" style="" data-id="D" x="-90" y="-51" width="180" height="102" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -36)"><rect/><foreignObject width="120" height="72"><div style="display: table; white-space: break-spaces; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Fastapi Websocket server</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-E-9" data-look="classic" data-id="E" data-node="true" data-et="node" transform="translate(443.26041666666663, 1061)"><rect class="basic label-container" style="" data-id="E" x="-90" y="-39" width="180" height="78" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -24)"><rect/><foreignObject width="120" height="48"><div style="display: table; white-space: break-spaces; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Deepgram STT Nova 3</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-F-11" data-look="classic" data-id="F" data-node="true" data-et="node" transform="translate(218.76041666666663, 1243)"><rect class="basic label-container" style="" data-id="F" x="-90" y="-39" width="180" height="78" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -24)"><rect/><foreignObject width="120" height="48"><div style="display: table; white-space: break-spaces; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Transcript Queue</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-Agent-13" data-look="classic" data-id="Agent" data-node="true" data-et="node" transform="translate(119.16666666666666, 197)"><rect class="basic label-container" style="" data-id="Agent" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>LangGraph</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-Redis-14" data-look="classic" data-id="Redis" data-node="true" data-et="node" transform="translate(119.16666666666666, 39)"><rect class="basic label-container" style="" data-id="Redis" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Upstash Redis</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-Groq-17" data-look="classic" data-id="Groq" data-node="true" data-et="node" transform="translate(154.66666666666666, 311)"><rect class="basic label-container" style="" data-id="Groq" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>Groq</p></span></div></foreignObject></g></g><g class="node default" id="export-svg-flowchart-DeepGramTTS-19" data-look="classic" data-id="DeepGramTTS" data-node="true" data-et="node" transform="translate(334.6666666666667, 405)"><rect class="basic label-container" style="" data-id="DeepGramTTS" x="-90" y="-27" width="180" height="54" stroke="url(#gradient)"/><g class="label" style="" transform="translate(-60, -12)"><rect/><foreignObject width="120" height="24"><div style="display: table; white-space: normal; overflow-wrap: break-word; line-height: 1.5; max-width: 120px; text-align: center; width: 120px;" xmlns="http://www.w3.org/1999/xhtml"><span class="nodeLabel"><p>DeepGram TTS</p></span></div></foreignObject></g></g></g></g></g><defs><filter id="export-svg-drop-shadow" height="130%" width="130%"><feDropShadow dx="4" dy="4" stdDeviation="0" flood-opacity="0.06" flood-color="#FFFFFF"/></filter></defs><defs><filter id="export-svg-drop-shadow-small" height="150%" width="150%"><feDropShadow dx="2" dy="2" stdDeviation="0" flood-opacity="0.06" flood-color="#FFFFFF"/></filter></defs><linearGradient id="export-svg-gradient" gradientUnits="objectBoundingBox" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#cccccc" stop-opacity="1"/><stop offset="100%" stop-color="hsl(180, 0%, 18.3529411765%)" stop-opacity="1"/></linearGradient></svg>iceassitant-arch.svg…]()


## Technology Stack

| Area | Technology | Purpose |
|---|---|---|
| UI | React, TypeScript, Vite, Tailwind CSS, Framer Motion | Enquiry and voice interface |
| Browser audio | MediaDevices, MediaRecorder, WebSocket, MediaSource | Capture and streamed playback |
| API | Node.js, Express, TypeScript, Axios | Form and application API |
| Data | MongoDB, Mongoose | Visitor and session metadata |
| Agent server | Python, FastAPI, Uvicorn | WebSocket and AI service |
| Orchestration | LangGraph, LangChain | Intent classification and conditional routing |
| LLM | Groq through ChatGroq | Classification and response generation |
| Speech | Deepgram Nova-3 STT, Aura-2 Athena TTS | Speech recognition and synthesis |
| RAG | LlamaIndex, LlamaParse, BGE embeddings | Brochure parsing and semantic retrieval |
| Memory | Upstash Redis | Recent conversation history |
| Validation | Zod, Pydantic | Request validation |

## Repository Structure

    voiceAssitant/
    ├── frontend/              # React + TypeScript voice UI
    │   └── src/
    │       ├── components/    # MicSpeaker voice component
    │       └── pages/         # Enquiry/home page
    ├── backend/               # Express + TypeScript API
    │   └── src/
    │  
    │       ├── Db/            # MongoDB connection
    │       ├── Form/          # Form service, controller, routes
    │       └── Validation/    # Zod validation
    └── agentBackend/          # FastAPI + LangGraph agent
        └── src/
            ├── Agents/        # Graph, agent nodes, prompts, services
            ├── Deepgram/      # STT and TTS adapters
            ├── Memory/        # Redis short-term memory
            ├── rag/           # Brochure and retrieval/index code
            ├── websocket/     # Real-time audio endpoint
            └── server.py      # FastAPI entry point

## Run Locally

### Requirements
- Node.js and npm
- Python 3.12+
- Poetry
- MongoDB
- API credentials for Groq, Deepgram, LlamaParse, Hugging Face, and Upstash Redis

### Frontend

    cd frontend
    npm install
    npm run dev

### Express backend

Create backend/.env with the variables used by the backend:

    PORT=4000
    MONG_URL=your_mongodb_connection_string
   

Then run:

    cd backend
    npm install
    npm run dev

### FastAPI agent backend

Create agentBackend/.env:

    GROQ_API=your_groq_api_key
    DEEPGRAM_API_KEY=your_deepgram_api_key
    LLAMAPARSER_API_KEY=your_llamaparse_api_key
    HF_TOKEN=your_huggingface_token
    UPSTASH_REDIS_REST_URL=your_upstash_redis_url
    UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_token

Then run:

    cd agentBackend
    poetry install
    poetry run uvicorn server:app  --reload --port 8000

### Configuration note

The checked-in frontend currently uses local URLs for the Express API and WebSocket, and the agent code contains a machine-specific brochure/index path. Update these to environment-driven, project-relative configuration before running on another machine or deploying. Production deployments should use HTTPS/WSS, restricted CORS, and managed secrets.

## Engineering Decisions

- **Voice-first UX:** lets visitors ask multiple questions naturally without navigating a static FAQ.
- **Service separation:** Express owns application/lead data; FastAPI handles asynchronous agent and audio work.
- **LangGraph routing:** makes the conversation flow explicit and extensible.
- **RAG:** retrieves project-specific facts from a brochure to improve factual grounding.
- **Redis memory:** enables contextual follow-ups with bounded history and expiry.
- **Streaming audio:** starts playback from generated chunks rather than waiting for a complete audio file; interruption is supported by cancelling in-flight work.

## Limitations and Future Work

This is a development-stage portfolio project, not a claim of production-grade deployment. Current improvements to prioritize:

- Move API and WebSocket endpoints into environment variables.
- Replace absolute local document/index paths with portable configuration.
- Add an environment template and startup validation for required secrets.
- Improve user-facing handling of network, STT, LLM, retrieval, and TTS failures.
- Add privacy-conscious logging and consent-aware handling of phone numbers and transcripts.
- Normalize phone numbers and enforce uniqueness at the database level.
- Add rate limiting, health checks, structured logs, and timeouts.
- Test form validation, graph routing, retrieval, WebSocket lifecycle, and interruption behavior.
- Add source-grounded response behavior and fallback answers when retrieval is weak.

These items are future improvements and are not described as already implemented.

## Portfolio Description

**Green Valley Residency AI Voice Assistant** is a full-stack conversational real-estate prototype that turns a property enquiry into a real-time voice consultation. It combines lead capture, streaming speech recognition, intent-aware LangGraph orchestration, brochure-based RAG, Redis conversation memory, and streamed text-to-speech.

The project demonstrates how frontend audio systems, backend APIs, and AI components can be integrated into one user-focused workflow.

## Author

**Nani Kumar**  
GitHub: https://github.com/Nani10011001
