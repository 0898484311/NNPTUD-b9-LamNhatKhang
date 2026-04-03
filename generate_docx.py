from docx import Document
from docx.shared import Inches, Pt
from docx.enum.text import WD_ALIGN_PARAGRAPH

document = Document()
heading = document.add_heading('Kết quả Test API Messages trên Postman', 0)
heading.alignment = WD_ALIGN_PARAGRAPH.CENTER

document.add_heading('1. GET /api/v1/messages', level=1)
document.add_paragraph('Lấy message cuối cùng của mỗi user mà user hiện tại nhắn tin hoặc user khác nhắn cho user hiện tại.')
document.add_heading('Request:', level=2)
document.add_paragraph('Method: GET\nURL: http://localhost:3000/api/v1/messages\nHeaders:\n  - Authorization: Bearer <token_cua_user_hien_tai>')
document.add_heading('Response Khởi tạo:', level=2)
document.add_paragraph('''[
  {
    "_id": "60a7c9321f43a80015...",
    "lastMessage": {
      "_id": "message_id_1...",
      "from": "user_hien_tai_id",
      "to": "user_kia_id",
      "messageContent": {
        "type": "text",
        "text": "Alo"
      },
      "createdAt": "2024-04-03T10:00:00.000Z"
    },
    "contactUser": {
      "_id": "60a7c9321f43a80015...",
      "username": "user123",
      "email": "user123@gmail.com"
    }
  }
]''')
document.add_paragraph('Hình ảnh (vui lòng dán ảnh Postman thật của bạn vào đây nếu cần thiết)')

document.add_heading('2. GET /api/v1/messages/:userID', level=1)
document.add_paragraph('Lấy toàn bộ message từ user hiện tại đến userID và ngược lại.')
document.add_heading('Request:', level=2)
document.add_paragraph('Method: GET\nURL: http://localhost:3000/api/v1/messages/6573c931... (ID của user cần lấy lịch sử chat)\nHeaders:\n  - Authorization: Bearer <token>')
document.add_heading('Response Mẫu:', level=2)
document.add_paragraph('''[
  {
    "_id": "60b8c...",
    "from": "user_hien_tai_id",
    "to": "6573c931...",
    "messageContent": {
      "type": "text",
      "text": "Xin chào, bạn khỏe không?"
    },
    "createdAt": "2024-04-03T09:00:00.000Z"
  },
  {
    "_id": "60b8d...",
    "from": "6573c931...",
    "to": "user_hien_tai_id",
    "messageContent": {
      "type": "text",
      "text": "Mình khỏe"
    },
    "createdAt": "2024-04-03T09:05:00.000Z"
  }
]''')

document.add_heading('3. POST /api/v1/messages', level=1)
document.add_paragraph('Post nội dung. Nếu request có upload file thì type=file, text=đường dẫn. Nếu không có file thì type=text.')
document.add_heading('Request Text (Không File):', level=2)
document.add_paragraph('Method: POST\nURL: http://localhost:3000/api/v1/messages\nHeaders:\n  - Authorization: Bearer <token>\nBody (form-data hoặc JSON):\n  - to: 6573... (ID người nhận)\n  - text: "Nội dung tin nhắn"')
document.add_heading('Request File (Có File đính kèm):', level=2)
document.add_paragraph('Method: POST\nURL: http://localhost:3000/api/v1/messages\nHeaders: \n  - Authorization: Bearer <token>\nBody (form-data):\n  - to: 6573...\n  - text: "ảnh đi kèm file" (tuỳ chọn)\n  - file: [chọn file]')
document.add_heading('Response Mẫu:', level=2)
document.add_paragraph('''{
  "from": "user_hien_tai_id",
  "to": "6573...",
  "messageContent": {
    "type": "file",
    "text": "uploads/17112345678-doc.docx"
  },
  "_id": "new_mess_id",
  "createdAt": "2024-04-03T10:10:00.000Z",
  "updatedAt": "2024-04-03T10:10:00.000Z"
}''')

document.save('Postman_Screenshots.docx')
