import openai
import os
import json
import base64
from PIL import Image
import io
from typing import Dict, Any, List

class AIService:
    def __init__(self):
        self.client = openai.OpenAI(api_key=os.getenv("OPENAI_API_KEY"))

    async def clean_diagram(self, canvas_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Clean and standardize a diagram using AI
        """
        try:
            # Extract drawing elements
            elements = canvas_data.get("elements", [])
            
            # Create a prompt for the AI to analyze and clean the diagram
            prompt = f"""
            Analyze this diagram data and provide cleaned/standardized coordinates and alignment suggestions:
            
            Elements: {json.dumps(elements[:10])}  # Limit for token efficiency
            
            Please provide:
            1. Aligned coordinates for better layout
            2. Suggested improvements for readability
            3. Standardized shapes and spacing
            
            Return as JSON with structure:
            {{
                "cleaned_elements": [...],
                "suggestions": ["..."],
                "improvements": {{
                    "alignment": "...",
                    "spacing": "...",
                    "layout": "..."
                }}
            }}
            """
            
            response = await self._call_openai_api(prompt)
            return response
            
        except Exception as e:
            print(f"AI cleaning error: {e}")
            return {
                "cleaned_elements": elements,
                "suggestions": ["AI service temporarily unavailable"],
                "improvements": {}
            }

    async def analyze_diagram_image(self, image_data: str) -> Dict[str, Any]:
        """
        Analyze a diagram image and provide insights
        """
        try:
            # Remove data URL prefix if present
            if image_data.startswith('data:image'):
                image_data = image_data.split(',')[1]
            
            response = self.client.chat.completions.create(
                model="gpt-4-vision-preview",
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "text": "Analyze this diagram and provide suggestions for improvement, alignment, and structure. Focus on layout optimization."
                            },
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/png;base64,{image_data}"
                                }
                            }
                        ]
                    }
                ],
                max_tokens=300
            )
            
            analysis = response.choices[0].message.content
            return {
                "analysis": analysis,
                "suggestions": analysis.split('\n')[:5]  # First 5 suggestions
            }
            
        except Exception as e:
            print(f"Image analysis error: {e}")
            return {
                "analysis": "Image analysis temporarily unavailable",
                "suggestions": []
            }

    async def _call_openai_api(self, prompt: str) -> Dict[str, Any]:
        """
        Make API call to OpenAI for text-based analysis
        """
        try:
            response = self.client.chat.completions.create(
                model="gpt-4",
                messages=[
                    {"role": "system", "content": "You are an expert diagram designer and layout optimizer."},
                    {"role": "user", "content": prompt}
                ],
                max_tokens=500,
                temperature=0.3
            )
            
            content = response.choices[0].message.content
            # Try to parse as JSON, fallback to text response
            try:
                return json.loads(content)
            except:
                return {"suggestions": [content]}
                
        except Exception as e:
            print(f"OpenAI API error: {e}")
            raise

# Global AI service instance
ai_service = AIService()