import os
import sys
import win32com.client

def ppt_to_pdf(input_ppt_path, output_pdf_folder=None):

    if not os.path.exists(input_ppt_path):
        print(f"Lỗi: File không tồn tại tại đường dẫn: {input_ppt_path}")
        return None

    try:
        # Khởi tạo đối tượng PowerPoint
        powerpoint = win32com.client.Dispatch("Powerpoint.Application")

        # Mở file PowerPoint
        presentation = powerpoint.Presentations.Open(os.path.abspath(input_ppt_path))

        # Xác định đường dẫn lưu file PDF
        ppt_dir = os.path.dirname(os.path.abspath(input_ppt_path))
        ppt_filename_base = os.path.splitext(os.path.basename(input_ppt_path))[0]

        if output_pdf_folder:
            if not os.path.exists(output_pdf_folder):
                os.makedirs(output_pdf_folder)
            output_pdf_path = os.path.join(os.path.abspath(output_pdf_folder), f"{ppt_filename_base}.pdf")
        else:
            output_pdf_path = os.path.join(ppt_dir, f"{ppt_filename_base}.pdf")

        # Lưu dưới dạng PDF
        # WdFormatPDF = 32 là định dạng PDF trong PowerPoint COM API
        presentation.SaveAs(os.path.abspath(output_pdf_path), 32)

        # Đóng bài thuyết trình và thoát PowerPoint
        presentation.Close()
        powerpoint.Quit()

        print(f"Chuyển đổi thành công: {input_ppt_path} -> {output_pdf_path}")
        return output_pdf_path

    except Exception as e:
        print(f"Đã xảy ra lỗi trong quá trình chuyển đổi: {e}")
        # Đảm bảo đóng PowerPoint nếu có lỗi
        try:
            powerpoint.Quit()
        except:
            pass
        return None

if __name__ == "__main__":
    input_file = r"C:\Users\v21070066\Downloads\ME材料生产及品质管理 IT Handover 1.pptx"
    output_folder = r"D:\Dev\Tools"
    ppt_to_pdf(input_file, output_folder)


    input_file_path = input("Nhập đường dẫn đầy đủ đến file PPT/PPTX: ")
    output_directory = input("Nhập đường dẫn thư mục lưu PDF (để trống để lưu cùng thư mục gốc): ")

    if not output_directory:
        output_directory = None

    ppt_to_pdf(input_file_path, output_directory)

    print("--- Ví dụ minh họa ---")
    print("Vui lòng thay thế 'path/to/your/example.pptx' bằng đường dẫn thực tế của bạn.")
    print("Ví dụ: ppt_to_pdf('C:/Users/YourUser/Documents/MyPresentation.pptx')")
    print("Hoặc để lưu vào thư mục khác: ppt_to_pdf('C:/Users/YourUser/Documents/MyPresentation.pptx', 'C:/Users/YourUser/Desktop/PDFs')")