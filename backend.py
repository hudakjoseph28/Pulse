from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import chromadb
import ollama

app = FastAPI(title="CreditAI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)

MODEL_NAME = "llama3.1:8b"
COLLECTION_NAME = "ios_dark_credit_knowledge_fixed_final"

class AskRequest(BaseModel):
    question: str


def init_database():
    client = chromadb.Client()
    try:
        collection = client.get_collection(name=COLLECTION_NAME)
    except Exception:
        collection = client.create_collection(name=COLLECTION_NAME)
        credit_facts = [
            "Credit utilization represents your total card balances divided by your total credit limits. Keeping this under 30% is a baseline, but keeping it below 10% is optimal for maximizing your score.",
            "A secured credit card requires a cash security deposit which acts as your limit. It is designed for beginners to build credit history safely because it reports to the major bureaus just like a standard card.",
            "Payment history is the largest factor in your FICO score, accounting for 35%. A single late payment that drops past 30 days overdue can heavily tank your score.",
            "Hard inquiries occur when a lender reviews your credit application. They drop your score by a few points temporarily. Soft inquiries (like checking your own score) have zero impact.",
        ]
        collection.add(documents=credit_facts, ids=[f"fact_{i}" for i in range(len(credit_facts))])
    return collection

collection = init_database()


def build_system_instruction():
    return (
        "You are a helpful credit coach. Use the provided context to answer the inquiry.\n"
        "CRITICAL FORMATTING RULE: Every response must use this exact markdown template:\n"
        "### ⏱️ TL;DR\n[1-2 sentence punchy summary here]\n\n---\n"
        "### 🔍 Deep Dive\n[Detailed conversational answer here]\n\n"
        "End with a short line stating this is educational info, not legal financial advice."
    )


@app.post("/ask")
async def ask_question(request: AskRequest):
    question = request.question.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Question is required.")

    results = collection.query(query_texts=[question], n_results=2)
    documents = results.get("documents", [[]])
    retrieved_context = " ".join(documents[0] if documents and documents[0] else [])

    response = ollama.generate(
        model=MODEL_NAME,
        system=build_system_instruction(),
        prompt=f"Context: {retrieved_context}\n\nQuestion: {question}",
        options={"temperature": 0.4},
    )

    answer = response.get("response")
    return {"answer": answer}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("backend:app", host="0.0.0.0", port=8000, reload=True)
