from typing import Optional
import ollama
from fastapi import HTTPException
from config import OLLAMA_MODEL


def ask_ollama(prompt: str, system_prompt: Optional[str] = None) -> str:
    try:
        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})
        messages.append({"role": "user", "content": prompt})

        response = ollama.chat(model=OLLAMA_MODEL, messages=messages)
        return response["message"]["content"]
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Error Ollama: {str(e)}")


def check_ollama_connection() -> None:
    try:
        ollama.list()
    except Exception as e:
        raise HTTPException(status_code=503, detail=str(e))