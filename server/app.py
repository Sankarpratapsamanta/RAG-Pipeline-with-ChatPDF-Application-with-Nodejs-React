import chromadb
from sentence_transformers import SentenceTransformer
import google.generativeai as genai
from pypdf import PdfReader
import sys
import os

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

genai.configure(api_key=GOOGLE_API_KEY)




pdf_path = sys.argv[1]

question = sys.argv[2]


reader = PdfReader(pdf_path)
googleModel = genai.GenerativeModel("gemini-2.5-flash")


pdf_text =""

for page in reader.pages:
    pdf_text += page.extract_text()

chunk_size = 200

chunks=[]

for i in range(0,len(pdf_text), chunk_size):
    chunk = pdf_text[i:i+chunk_size]
    chunks.append(chunk)


model = SentenceTransformer("all-MiniLM-L6-v2")
embeddings = model.encode(chunks)

client = chromadb.Client()
collection = client.get_or_create_collection(
    name="my_collection"
)

collection.add(
    documents=chunks,
    embeddings=embeddings.tolist(),
    ids=[
        str(i)
        for i in range(len(chunks))
    ],
)


query_embeddings = model.encode([question])


results = collection.query(
    query_embeddings=query_embeddings.tolist(),
    n_results=1
)


context = "\n".join(results["documents"][0])


prompt = f"""
Answer the question.

Context:
{context}

Question:
{question}
"""


response = googleModel.generate_content(prompt)

print(response.text)