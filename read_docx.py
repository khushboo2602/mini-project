import zipfile
import xml.etree.ElementTree as ET
import sys

def read_docx(file_path):
    try:
        with zipfile.ZipFile(file_path, 'r') as docx:
            xml_content = docx.read('word/document.xml')
            tree = ET.XML(xml_content)
            # XML namespace for Word doc
            WORD_NAMESPACE = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
            PARA = WORD_NAMESPACE + 'p'
            TEXT = WORD_NAMESPACE + 't'
            text_content = []
            for paragraph in tree.iter(PARA):
                texts = [node.text for node in paragraph.iter(TEXT) if node.text]
                if texts:
                    text_content.append(''.join(texts))
            return '\n'.join(text_content)
    except Exception as e:
        return str(e)

if __name__ == '__main__':
    with open('synopsis_output.txt', 'w', encoding='utf-8') as f:
        f.write(read_docx(sys.argv[1]))
