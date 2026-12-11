import re
import json
import ast
import os

# ระบุชื่อโฟลเดอร์ที่เก็บไฟล์ .txt
DATA_DIR = 'data'
MANIFEST_FILE = os.path.join(DATA_DIR, 'manifest.json')

# รายชื่อไฟล์ที่ต้องการแปลง (ไม่ต้องใส่ path เต็ม)
FILES = ['g1.txt', 'g2.txt', 'g3.txt', 'g4.txt', 'ea.txt', 'trm.txt']

def decode_file(filename):
    """แปลงไฟล์ .txt → .json คืนค่า True ถ้าสำเร็จ"""
    
    # ต่อ path ให้ชี้ไปที่โฟลเดอร์ data
    input_file = os.path.join(DATA_DIR, filename)
    output_file = input_file.replace('.txt', '.json')
    
    # 1. อ่านไฟล์
    try:
        with open(input_file, 'r', encoding='utf-8') as f:
            raw = f.read()
    except FileNotFoundError:
        print(f'⏭️  {input_file} — ไม่พบไฟล์ ข้ามไป')
        return False
    
    # 2. ตรวจสอบว่าไฟล์ว่างหรือไม่มีข้อมูล
    if not raw.strip():
        print(f'⏭️  {input_file} — ไฟล์ว่าง ข้ามไป')
        return False
    
    # 3. หา inner JSON string
    match = re.search(r'\[\["op\.exec",\[0,"([\s\S]*)"\]\]\s*$', raw)
    if not match:
        match = re.search(r'\[\["op\.exec",\[0,"([\s\S]*)"]', raw)
    
    if not match:
        print(f'⏭️  {input_file} — ไม่มีข้อมูล (หา pattern ไม่เจอ) ข้ามไป')
        return False
    
    inner_raw = match.group(1)
    print(f'📂 {input_file} — Inner raw length: {len(inner_raw)}')
    
    # 4. แทน newline จริงด้วย \n (escape)
    inner_raw = inner_raw.replace('\r\n', '\\n').replace('\n', '\\n').replace('\r', '\\r')
    
    # 5. Decode ด้วย ast.literal_eval
    try:
        decoded = ast.literal_eval('"' + inner_raw + '"')
        print(f'   ✅ Decode ชั้น 1 สำเร็จ ({len(decoded)} ตัวอักษร)')
    except Exception as e:
        print(f'   ❌ Decode ล้มเหลว: {e}')
        return False
    
    # 6. แทน newline จริงที่เหลือใน decoded ด้วย \n
    decoded = decoded.replace('\r\n', '\\n').replace('\n', '\\n').replace('\r', '\\r').replace('\t', '\\t')
    
    # 7. Parse JSON
    try:
        data = json.loads(decoded)
        
        # บันทึกเป็น .json
        with open(output_file, 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            
        # ตรวจสอบว่าเป็น Array หรือ Object เพื่อแจ้งผลให้ถูกต้อง
        if isinstance(data, list):
            info = f'{len(data)} records'
        elif isinstance(data, dict):
            info = f'Object (keys: {", ".join(list(data.keys())[:3])}...)'
        else:
            info = f'type: {type(data).__name__}'
            
        print(f'   ✅ สำเร็จ! → {output_file} ({info})\n')
        return True
        
    except json.JSONDecodeError as e:
        print(f'   ❌ JSON parse ล้มเหลว: {e}')
        pos = e.pos
        print(f'   บริบท: ...{repr(decoded[max(0, pos-80):pos])}⬇️{repr(decoded[pos:pos+80])}...')
        return False


# === MAIN ===
if __name__ == '__main__':
    print('=' * 50)
    print('🚀 เริ่มแปลงข้อมูล')
    print('=' * 50 + '\n')
    
    success_count = 0
    skip_count = 0
    generated_files = []
    web_files = []
    
    for f in FILES:
        if decode_file(f):
            success_count += 1
            output_file = f.replace('.txt', '.json')
            generated_files.append(output_file)
            if output_file == 'g1.json':
                web_files.append(output_file)
        else:
            skip_count += 1

    supplemental_file = 'g3-supplement.json'
    if os.path.isfile(os.path.join(DATA_DIR, supplemental_file)):
        web_files.append(supplemental_file)

    with open(MANIFEST_FILE, 'w', encoding='utf-8') as f:
        json.dump({'files': web_files}, f, ensure_ascii=False, indent=2)
    print(f'📄 รายการไฟล์ข้อมูล → {MANIFEST_FILE}')
    
    print('=' * 50)
    print(f'📊 สรุป: สำเร็จ {success_count} / ข้าม {skip_count} / ทั้งหมด {len(FILES)} ไฟล์')
    print('=' * 50)