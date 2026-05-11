import os
from dotenv import load_dotenv
from supabase import create_client, Client
from openai import OpenAI
import google.generativeai as genai

# Load environment variables
load_dotenv()

# --- Google Gemini Configuration ---
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")
EMBED_MODEL = "models/text-embedding-004"
if GOOGLE_API_KEY:
    genai.configure(api_key=GOOGLE_API_KEY)

# --- Groq / OpenAI Configuration ---
GROQ_API_KEY = os.getenv("GROQ_API_KEY")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

API_KEY = GROQ_API_KEY or OPENAI_API_KEY
BASE_URL = "https://api.groq.com/openai/v1" if GROQ_API_KEY else None

if not API_KEY:
    print("⚠️ Warning: GROQ_API_KEY or OPENAI_API_KEY not found in environment variables.")

# Initialize OpenAI Client (Compatible with Groq)
ai_client = OpenAI(
    api_key=API_KEY or "mock-key",
    base_url=BASE_URL
)

# Initialize OpenRouter Client
openrouter_client = OpenAI(
    api_key=OPENROUTER_API_KEY or "mock-key",
    base_url="https://openrouter.ai/api/v1"
)

# Initialize GenAI Client (Google)
genai_client = genai

# --- Supabase Configuration ---
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    print("⚠️ Warning: SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY not found.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL and SUPABASE_KEY else None

# --- System Flags ---
USE_MULTI_AGENT = os.getenv("USE_MULTI_AGENT", "False").lower() == "true"

def get_supabase() -> Client:
    return supabase

def get_ai_client() -> OpenAI:
    return ai_client

def get_openrouter_client() -> OpenAI:
    return openrouter_client
