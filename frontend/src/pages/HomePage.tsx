import React, { useState, type SyntheticEvent } from 'react'
import axios from 'axios'
import { User, Phone } from 'lucide-react'
import { toast } from "react-toastify"
import MicSpeaker from '../components/MicSpeaker'

type Props = {}

const HomePage = (_props: Props) => {
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const [showUi, setShowUi] = useState<boolean>(false)

  const handlerClose = () => {
    setShowUi(false)
    console.log("button clicked")
  }
  interface infoSchema {
    name:string;
    phoneNumber:string
  }
  
    const [info,setInfo] = useState<infoSchema>({
  name:"",
  phoneNumber:""
  
    })


const submitHandler = async (e: SyntheticEvent<HTMLFormElement>) => {
  e.preventDefault();

  const { name, phoneNumber } = info;

  if (!name || !phoneNumber) {
    toast.error("All fields are required");
    return;
  }

  setIsLoading(true);

  try {
    const { data } = await axios.post(
      `${import.meta.env.VITE_API_URL}/form/v1`,
      info
    );

    if (data.success) {
      setShowUi(true);

      sessionStorage.setItem(
        "sessionId",
        data.formInfo.formSessionId
      );

      sessionStorage.setItem("user_name", data.formInfo.name);
      sessionStorage.setItem("phone_number", data.formInfo.phoneNumber);

      setInfo({ name: "", phoneNumber: "" });

      toast.success("Information submitted successfully");
    }
  } catch (error) {
    console.error("Form submission error:", error);

    if (axios.isAxiosError(error)) {
      console.error("Response:", error.response?.data);
      toast.error(
        error.response?.data?.message || "Unable to submit form"
      );
    } else {
      toast.error("Something went wrong");
    }
  } finally {
    setIsLoading(false);
  }
};

  return (
    <main className='min-h-screen bg-black w-full relative'>
  

 {showUi && 
 (<MicSpeaker onClose={handlerClose} />)}
      <section className='relative z-40 flex min-h-screen flex-col items-start justify-center px-5 py-10 sm:px-8 md:px-12 lg:px-20'>
        <div className='flex w-full max-w-2xl flex-col'>
          <h1 className='my-3 text-2xl font-bold text-white sm:text-3xl lg:text-4xl'>
            Find Your <span className="bg-gradient-to-r from-pink-500 to-rose-500 bg-clip-text px-1 py-3 text-transparent sm:px-2 md:px-4" > Perfect Property</span>
          </h1>
          <p className='max-w-full text-sm font-semibold text-slate-500 sm:max-w-[60%]'>Submit your details and our AI Real Estate
            Assistant will contact you to understand your property requirements.</p>
        </div>

        <form action="" onSubmit={submitHandler} className='mt-3 flex w-full max-w-xl flex-col gap-3'>

          <div className='flex w-full flex-col gap-3 sm:flex-row'>
            <label htmlFor="" className="group relative w-full sm:flex-1">
              <span className="absolute  left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-pink-400" >
                <User size={20} className=""/>
              </span>
              <input type="text"
                value={info.name}
                onChange={(e:React.ChangeEvent<HTMLInputElement>)=>setInfo({
                  ...info, name:e.target.value
                })}
                className='w-full min-w-0 rounded-2xl border border-slate-200 bg-white/90 py-3 pl-12 pr-4 text-slate-700 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:border-pink-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus-visible:ring-2 focus-visible:ring-pink-500/50' placeholder='Your Name'  />
            </label>

            <label className="group relative w-full sm:flex-1">
              <span className="absolute text-slate-400 left-4 top-1/2 -translate-y-1/2 group-focus-within:text-pink-400">
                <Phone className="" size={20}/>
              </span>
              <input
                type="text"
                value={info.phoneNumber}
                onChange={(e:React.ChangeEvent<HTMLInputElement>)=>setInfo({
                  ...info, phoneNumber:e.target.value
                })}
                className="w-full min-w-0 rounded-2xl border border-slate-200 bg-white/90 py-3 pl-12 pr-4 text-slate-700 shadow-sm transition-all duration-200 placeholder:text-slate-400 hover:border-pink-300 focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 focus-visible:ring-2 focus-visible:ring-pink-500/50" placeholder="phoneNumber"
              />
            </label>

          </div>
          <div className='flex flex-col gap-2'>
            {
              isLoading ? (
                <button
                  type="submit"
                  className='w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-3 font-semibold text-white shadow-sm shadow-pink-200 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-sm hover:shadow-pink-300 flex gap-2 justify-center cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-pink-500/30'>
                  <span className="border-t-0 border-2 border-white p-3 py-1  animate-spin rounded-full "></span>  Consultationing...
                </button>
              ) : (
                <button
                  type="submit"
                  className='w-full rounded-2xl bg-gradient-to-r from-pink-500 to-rose-500 px-4 py-3 font-semibold text-white shadow-sm shadow-pink-200 transition-all duration-200 hover:translate-y-[-1px] hover:shadow-sm hover:shadow-pink-300 focus:outline-none focus:ring-2 focus:ring-pink-500/30'> Get Consultation </button>
              )
            }
            <div className='flex flex-col gap-2'>
              <p className='text-slate-500 text-sm font-bold'>
                ✓ Free Consultation </p>
              <p className='text-slate-500 text-sm font-bold' >
                ✓ No Spam Calls
              </p>
              <p className='text-slate-500 text-sm font-bold'>
                ✓ AI Assistant Available 24/7
              </p>
            </div>
          </div>

        </form>
      </section>
    </main>
  )
}

export default HomePage