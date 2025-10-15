# landing/views.py
from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
import requests
import json
from .models import ContactMessage
from django.conf import settings

def index(request):
    return render(request, 'index.html')

@csrf_exempt
def submit_contact(request):
    if request.method == 'POST':
        try:
            # Ma'lumotlarni olish
            data = json.loads(request.body)
            name = data.get('name', '').strip()
            phone = data.get('phone', '').strip()
            email = data.get('email', '').strip()
            course = data.get('course', '').strip()
            message = data.get('message', '').strip()

            # Validatsiya
            if not name or not phone:
                return JsonResponse({
                    'success': False,
                    'message': 'Ism va telefon raqamini kiriting!'
                })

            # Bazaga saqlash
            contact = ContactMessage(
                name=name,
                phone=phone,
                email=email,
                course_interest=course,
                message=message
            )
            contact.save()

            # Telegramga yuborish
            telegram_result = send_telegram_message(name, phone, email, course, message)
            
            if telegram_result:
                return JsonResponse({
                    'success': True,
                    'message': 'Xabaringiz yuborildi! Tez orada aloqaga chiqamiz.'
                })
            else:
                return JsonResponse({
                    'success': True,
                    'message': 'Xabaringiz qabul qilindi! (Telegramga yuborilmadi)'
                })

        except Exception as e:
            return JsonResponse({
                'success': False,
                'message': f'Xatolik: {str(e)}'
            })
    
    return JsonResponse({'success': False, 'message': 'Faqat POST so\'rov qabul qilinadi'})

def send_telegram_message(name, phone, email, course, message):
    try:
        # Telegram sozlamalari
        BOT_TOKEN = settings.TELEGRAM_BOT_TOKEN  # O'zingizning bot tokenizingizni qo'ying
        CHAT_ID = settings.TELEGRAM_CHAT_ID      # O'zingizning chat ID ingizni qo'ying

        # Xabarni tayyorlash
        text = f"""
📩 *Yangi Xabar*

👤 *Ism:* {name}
📞 *Telefon:* {phone}
📧 *Email:* {email if email else "Yo'q"}
🎓 *Kurs:* {course if course else "Ko'rsatilmagan"}
💭 *Xabar:* {message if message else "Ko'rsatilmagan"}
        """.strip()

        # Telegram API ga so'rov
        url = f"https://api.telegram.org/bot{BOT_TOKEN}/sendMessage"
        payload = {
            'chat_id': CHAT_ID,
            'text': text,
            'parse_mode': 'Markdown'
        }
        
        response = requests.post(url, json=payload, timeout=10)
        return response.status_code == 200
        
    except:
        return False