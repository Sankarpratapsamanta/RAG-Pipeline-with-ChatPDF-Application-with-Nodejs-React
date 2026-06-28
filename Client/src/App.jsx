import { useState ,useEffect,useRef } from 'react'
import './App.css'
import axios from "axios"


function App() {
  const [file,setFile] =useState(null)
  const [messages,setMessages]=useState([]);
  const [question,setQuestion] = useState("")
  const [loading,setLoading]=useState(false);

  const bottomRef = useRef();
  useEffect(()=>{
    bottomRef.current?.scrollIntoView({
      behavior:"smooth"
    })
  },[messages])

  const uploadPDF=async()=>{
    if(!file) return;

    const formData = new FormData();

    formData.append("pdf",file);

    setLoading(true)

    try {
      await axios.post("http://localhost:3001/upload",formData);

      setMessages(prev=>[
        ...prev,{
          sender:"system",
          text:`${file.name} uploaded successfully`
        }
      ])
    } catch (error) {
      console.log(error)
      alert("Upload failed");
    }

    setLoading(false)

  }

  const handleQuestion=async()=>{
    if(!question) return;

    const curQ = question;

    setMessages(prev=>[
      ...prev,
      {
        sender:"user",
        text:curQ
      }
    ])
    setQuestion("");

    setLoading(true);

    try {
      const response = await axios.post("http://localhost:3001/chat",{question:curQ});

      console.log(response)
      setMessages(prev=>[
        ...prev,
        {
          sender:"ai",
          text:response.data.answer
        }
      ])
    } catch (error) {
      setMessages(prev=>[
        ...prev,
        {
          sender:"ai",
          text:"Error"
        }
      ])
    }

    setLoading(false)

  }
  return (
    <div className='container' ref={bottomRef}>
      <div className='chat'>
        <div className='header'>
          <h1>Chat with Any PDF</h1>

          <p>React + Node + Python + Gemini + RAG</p>
        </div>

        <div className='upload'>
          <input type="file" accept='.pdf' onChange={e=>setFile(e.target.files[0])}/>

          <button onClick={uploadPDF}>Upload</button>
        </div>


        <div className='messages'>
          {
            messages.length === 0 &&

            <div className='welcome'>
              Upload a PDF and ask anything about it !
            </div>
          }

          {
            messages.map((msg,index)=>(
              <div key={index} className={`message ${msg.sender}`}>

                <b>
                  {
                    msg.sender === "user" ? "You"
                    :msg.sender === "ai" ? "AI" : "System"
                  }

                  :
                </b>
                <br />
                {msg.text}
              </div>
            ))
          }


          {
            loading && 
            <div className='typing'>
              AI is thinking...
            </div>
          }
        </div>




        <div className='footer'>
          <input value={question} onChange={e=>setQuestion(e.target.value)} placeholder='Ask about PDF'/>
          <button onClick={handleQuestion}>Send</button>
        </div>
      </div>
    </div>
  )
}

export default App
