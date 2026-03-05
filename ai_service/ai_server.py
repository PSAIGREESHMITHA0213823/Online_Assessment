
# # # import os
# # # import cv2
# # # import numpy as np
# # # from flask import Flask, request, jsonify
# # # from ultralytics import YOLO
# # # from flask_cors import CORS
# # # import base64

# # # app = Flask(__name__)
# # # CORS(app)

# # # # load YOLOv8 model once
# # # model = YOLO("yolov8s.pt")   # You can change to yolov8s.pt for better accuracy

# # # @app.route("/detect", methods=["POST"])
# # # def detect():
# # #     try:
# # #         data = request.json
# # #         if not data or 'image' not in data:
# # #             return jsonify({"error": "No image data provided"}), 400

# # #         # Decode base64 image
# # #         header, encoded = data['image'].split(",", 1)
# # #         nparr = np.frombuffer(base64.b64decode(encoded), np.uint8)
# # #         img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

# # #         if img is None:
# # #             return jsonify({"error": "Failed to decode image"}), 400

# # #         results = model(img, conf=0.25, verbose=False)

# # #         person_count = 0
# # #         phone_detected = False

# # #         # Get image size for filtering small false detections
# # #         img_height, img_width, _ = img.shape
# # #         min_area = (img_width * img_height) * 0.02  # ignore tiny boxes (<2% image)

# # #         for r in results:
# # #             for box in r.boxes:
# # #                 cls_id = int(box.cls[0])
# # #                 label = model.names[cls_id]
# # #                 confidence = float(box.conf[0])

# # #                 # Get box area
# # #                 x1, y1, x2, y2 = box.xyxy[0]
# # #                 box_area = (x2 - x1) * (y2 - y1)

# # #                 # Ignore very small detections (reduces false positives)
# # #                 if box_area < min_area:
# # #                     continue

# # #                 if label == "person":
# # #                     person_count += 1

# # #                 if label in ["cell phone", "mobile phone"]:
# # #                     phone_detected = True

# # #         #Warning logic

# # #         warning = None

# # #         if phone_detected and person_count > 1:
# # #             warning = "CRITICAL: Multiple persons AND mobile phone detected"

# # #         elif phone_detected:
# # #             warning = "WARNING: Mobile phone detected"

# # #         elif person_count > 1:
# # #             warning = "ALERT: Multiple persons detected"

# # #         else:
# # #             warning = None

# # #         print(f"Detect: People[{person_count}] Phone[{phone_detected}] -> {warning}")

# # #         return jsonify({
# # #             "person_count": person_count,
# # #             "phone_detected": phone_detected,
# # #             "warning": warning,
# # #             "violation_detected": warning is not None
# # #         })

# # #     except Exception as e:
# # #         print(f"❌ ERROR: {str(e)}")
# # #         return jsonify({"error": str(e)}), 500


# # # if __name__ == "__main__":
# # #     app.run(host="0.0.0.0", port=5001, debug=False)
# # import os
# # import cv2
# # import numpy as np
# # from flask import Flask, request, jsonify
# # from ultralytics import YOLO
# # from flask_cors import CORS
# # import base64

# # app = Flask(__name__)
# # CORS(app)

# # model = YOLO("yolov8s.pt") 

# # @app.route("/detect", methods=["POST"])
# # def detect():
# #     try:
# #         data = request.json
# #         header, encoded = data['image'].split(",", 1)
# #         nparr = np.frombuffer(base64.b64decode(encoded), np.uint8)
# #         img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

# #         results = model(img, conf=0.25, verbose=False)
# #         person_count = 0
# #         phone_detected = False

# #         img_height, img_width, _ = img.shape
# #         min_area = (img_width * img_height) * 0.005 # Professional calibration for webcams

# #         for r in results:
# #             for box in r.boxes:
# #                 label = model.names[int(box.cls[0])]
# #                 x1, y1, x2, y2 = box.xyxy[0]
# #                 if ((x2 - x1) * (y2 - y1)) < min_area: continue

# #                 if label == "person": person_count += 1
# #                 if label in ["cell phone", "mobile phone"]: phone_detected = True

# #         warning = None
# #         if phone_detected and person_count > 1: warning = "CRITICAL: Multiple faces & Phone"
# #         elif phone_detected: warning = "Mobile phone detected"
# #         elif person_count > 1: warning = "Multiple faces detected"
# #         elif person_count == 0: warning = "No face detected"

# #         return jsonify({
# #             "person_count": person_count,
# #             "phone_detected": phone_detected,
# #             "warning": warning,
# #             "violation_detected": warning is not None
# #         })
# #     except Exception as e:
# #         return jsonify({"error": str(e)}), 500

# # if __name__ == "__main__":
# #     app.run(host="0.0.0.0", port=5001)
# # #correct yesterday
# # import os
# import cv2
# import numpy as np
# from flask import Flask, request, jsonify
# from ultralytics import YOLO
# from flask_cors import CORS
# import base64

# # New imports for extra features
# import mediapipe as mp

# app = Flask(__name__)
# CORS(app)

# # Load YOLO model
# model = YOLO("yolov8s.pt")

# # Initialize Mediapipe Face Mesh
# mp_face_mesh = mp.solutions.face_mesh
# face_mesh = mp_face_mesh.FaceMesh(static_image_mode=True, max_num_faces=1)

# # -------------------- AI DETECTION ROUTE --------------------
# @app.route("/detect", methods=["POST"])
# def detect():
#     try:
#         data = request.json
#         header, encoded = data['image'].split(",", 1)
#         nparr = np.frombuffer(base64.b64decode(encoded), np.uint8)
#         img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

#         if img is None:
#             return jsonify({"error": "Invalid image"}), 400

#         # -------------------- BLUR DETECTION --------------------
#         gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
#         gray = cv2.GaussianBlur(gray, (5, 5), 0)
#         blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
#         BLUR_THRESHOLD = 80
#         blur_detected = blur_score < BLUR_THRESHOLD

#         # -------------------- YOLO DETECTION --------------------
#         results = model(img, conf=0.25, verbose=False)
#         person_count = 0
#         phone_detected = False
#         img_height, img_width, _ = img.shape
#         min_area = (img_width * img_height) * 0.005

#         for r in results:
#             for box in r.boxes:
#                 label = model.names[int(box.cls[0])]
#                 x1, y1, x2, y2 = box.xyxy[0]
#                 box_area = (x2 - x1) * (y2 - y1)
#                 if box_area < min_area:
#                     continue

#                 if label == "person":
#                     person_count += 1
#                 if label in ["cell phone", "mobile phone"]:
#                     phone_detected = True

#         # -------------------- NEW FEATURES --------------------
#         face_angle_warning = None
#         face_mask_warning = None
#         #emotion_warning = None  # Skipped FER to avoid pkg_resources issues

#         # Mediapipe face mesh
#         rgb_img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
#         results_mesh = face_mesh.process(rgb_img)

#         if results_mesh.multi_face_landmarks:
#             for face_landmarks in results_mesh.multi_face_landmarks:
#                 nose_tip = face_landmarks.landmark[1]  # Nose tip
#                 left_eye = face_landmarks.landmark[33]
#                 right_eye = face_landmarks.landmark[263]

#                 # Face angle detection
#                 eye_center_x = (left_eye.x + right_eye.x) / 2
#                 nose_x = nose_tip.x
#                 angle_diff = abs(nose_x - eye_center_x) * 100  # scaled
#                 if angle_diff > 15:
#                     face_angle_warning = "Looking away / Head tilted"

#                 # Simple mask detection (mouth region darker -> covered)
#                 h, w, _ = img.shape
#                 mouth_y = int(nose_tip.y * h + 20)
#                 mouth_x = int(nose_tip.x * w)
#                 mouth_region = gray[mouth_y: mouth_y + 30, mouth_x - 15: mouth_x + 15]
#                 if mouth_region.size > 0 and mouth_region.mean() < 50:
#                     face_mask_warning = "Face covered / Mask detected"

#         # -------------------- WARNING LOGIC --------------------
#         warning = None
#         if person_count == 0:
#             warning = "No face detected"
#         elif phone_detected and person_count > 1:
#             warning = "CRITICAL: Multiple faces & Phone"
#         elif phone_detected:
#             warning = "Mobile phone detected"
#         elif person_count > 1:
#             warning = "Multiple faces detected"
#         elif blur_detected:
#             warning = "Blurred face detected"

#         # -------------------- LOGGING --------------------
#         print(f"Detect: People[{person_count}] Phone[{phone_detected}] -> {warning}")
#         print("Face Angle Warning:", face_angle_warning)
#         print("Face Mask Warning:", face_mask_warning)
#         print("----------------------------------")

#         # -------------------- RETURN JSON --------------------
#         return jsonify({
#             "person_count": int(person_count),
#             "phone_detected": bool(phone_detected),
#             "blur_detected": bool(blur_detected),
#             "face_angle_warning": face_angle_warning,
#             "face_mask_warning": face_mask_warning,
#             "warning": warning,
#             "violation_detected": bool(warning is not None)
#         })

#     except Exception as e:
#         print("Error:", str(e))
#         return jsonify({"error": str(e)}), 500

# if __name__ == "__main__":
#     app.run(host="0.0.0.0", port=5001) 
import os
import cv2
import numpy as np
from flask import Flask, request, jsonify
from ultralytics import YOLO
from flask_cors import CORS
import base64

app = Flask(__name__)
CORS(app)

# Load YOLO model
model = YOLO("yolov8s.pt")

@app.route("/detect", methods=["POST"])
def detect():
    try:
        data = request.json
        header, encoded = data['image'].split(",", 1)
        nparr = np.frombuffer(base64.b64decode(encoded), np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

        if img is None:
            return jsonify({"error": "Invalid image"}), 400

      #blur detection
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)

        # Noise reduction (stabilizes blur detection)
        gray = cv2.GaussianBlur(gray, (5, 5), 0)

        blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()
        print("Blur Score:", blur_score)

        BLUR_THRESHOLD = 10
        blur_detected = blur_score < BLUR_THRESHOLD
       
        results = model(img, conf=0.25, verbose=False)

        person_count = 0
        phone_detected = False

        img_height, img_width, _ = img.shape
        min_area = (img_width * img_height) * 0.005  # ignore very tiny boxes

        for r in results:
            for box in r.boxes:
                label = model.names[int(box.cls[0])]
                print("Detected Label:", label)
                x1, y1, x2, y2 = box.xyxy[0]

                box_area = (x2 - x1) * (y2 - y1)
                if box_area < min_area:
                    continue

                if label == "person":
                    person_count += 1

                if label in ["cell phone", "mobile phone"]:
                    phone_detected = True
      #warning 
        warning = None

        if person_count == 0:
            warning = "No face detected"
        elif phone_detected and person_count > 1:
            warning = "CRITICAL: Multiple faces & Phone"

        elif phone_detected:
            warning = "Mobile phone detected"

        elif person_count > 2:
            warning = "Multiple faces detected"

        elif blur_detected:
            warning = "Blurred face detected"
    

        print(f"Detect: People[{person_count}] Phone[{phone_detected}] -> {warning}")
        print("----------------------------------")

        return jsonify({
            "person_count": int(person_count),
            "phone_detected": bool(phone_detected),
            "blur_detected": bool(blur_detected),
            "warning": warning,
            "violation_detected": bool(warning is not None)
        })

    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001)
#correct now blur and no fcae dectection
#correct one adding extra features 

