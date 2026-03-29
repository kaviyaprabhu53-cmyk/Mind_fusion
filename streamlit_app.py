import streamlit as st
import cv2
import numpy as np
from deepface import DeepFace
import time
import pandas as pd
import plotly.express as px
from datetime import datetime, timedelta

# Streamlit UI Configuration
st.set_page_config(page_title="Mind & Motion Intelligence", layout="wide")

# Custom CSS for "Mind Recovery Mode"
def set_recovery_theme(is_active):
    if is_active:
        st.markdown(\"\"\"
            <style>
            .stApp {
                background-color: #e3f2fd;
                transition: background-color 2s ease;
            }
            .recovery-banner {
                background-color: #1976d2;
                color: white;
                padding: 20px;
                border-radius: 10px;
                margin-bottom: 20px;
                text-align: center;
            }
            </style>
            <div class="recovery-banner">
                <h2>Mind Recovery Mode Active</h2>
                <p>High stress detected. Let's focus on deep breathing and relaxation.</p>
            </div>
        \"\"\", unsafe_allow_html=True)

# Mock Data Generation for Intelligence Features
def get_mock_data():
    now = datetime.now()
    data = []
    for i in range(24):
        time_point = now - timedelta(hours=23-i)
        data.append({
            "Time": time_point.strftime("%H:%M"),
            "Mood": np.random.randint(40, 90),
            "Stress": np.random.randint(20, 80),
            "Activity": np.random.randint(10, 100)
        })
    return pd.DataFrame(data)

df = get_mock_data()

# Sidebar for controls
st.sidebar.title("🧠 Intelligence Center")
app_mode = st.sidebar.selectbox("Choose Mode", ["Dashboard", "Facial Emotion", "Intelligence Lab"])

# --- Intelligence Lab Features ---
if app_mode == "Intelligence Lab":
    st.title("🧠 Mind Intelligence Lab")
    
    # 1. Digital Mind Profile
    avg_stress = df["Stress"].mean()
    avg_activity = df["Activity"].mean()
    
    col1, col2 = st.columns([1, 2])
    with col1:
        st.subheader("👤 Digital Mind Profile")
        if avg_stress > 60 and avg_activity < 40:
            profile_type = "High Stress - Low Activity"
            st.warning(f"Type: {profile_type}")
            st.write("You tend to carry mental load without physical release.")
        else:
            profile_type = "Balanced Explorer"
            st.success(f"Type: {profile_type}")
            st.write("You maintain a healthy flow between mind and body.")
            
    # 2. Time-Based Mood Analysis
    with col2:
        st.subheader("📈 Circadian Mood Analysis")
        fig = px.line(df, x="Time", y=["Mood", "Stress"], title="Mood vs Stress Over 24h")
        st.plotly_chart(fig, use_container_width=True)

    # 3. Behavior Pattern Detection & 4. Stability Score
    st.divider()
    c1, c2 = st.columns(2)
    with c1:
        st.subheader("🔍 Pattern Detection")
        st.info("Pattern: 'Late Night Digital Loop' detected. High screen time before low sleep periods.")
        st.info("Pattern: 'Hydration Gap'. Stress peaks when water intake is low.")
        
    with c2:
        st.subheader("⚖️ Emotion Stability Score")
        stability = 85 # Mock score
        st.metric("Stability Score", f"{stability}/100", delta="Stable")
        st.progress(stability/100)

    # 5. Mind Recovery Mode (Simulation)
    st.divider()
    st.subheader("🛡️ Mind Recovery System")
    risk_sim = st.slider("Simulate Mental Risk Level", 0, 100, 40)
    if risk_sim > 75:
        set_recovery_theme(True)
        st.subheader("🧘 Relaxation Suggestions")
        st.write("- 4-7-8 Breathing Technique")
        st.write("- 10-minute progressive muscle relaxation")
        st.write("- Listen to 'Weightless' by Marconi Union")
    else:
        set_recovery_theme(False)

    # 6. AI Daily Journal
    st.divider()
    st.subheader("📝 AI Daily Journal")
    st.markdown(\"\"\"
    *Today was a day of moderate cognitive load. You peaked in stress around 2 PM but recovered well in the evening. 
    Your emotional stability remains high, though physical activity could be improved to offset digital fatigue.*
    \"\"\")

    # 7. What-If Analysis
    st.divider()
    st.subheader("🧪 What-If Analysis")
    sleep_sim = st.slider("What if I sleep (hours):", 4, 10, 7)
    screen_sim = st.slider("What if I reduce screen time to (hours):", 1, 12, 6)
    
    predicted_risk = 100 - (sleep_sim * 10) + (screen_sim * 5)
    st.write(f"Predicted Mental Risk Score: **{max(0, min(100, predicted_risk))}**")

# --- Facial Emotion Mode ---
elif app_mode == "Facial Emotion":
    st.title("📷 Real-Time Emotion Detection")
    run_camera = st.button("Start Camera")
    if run_camera:
        cap = cv2.VideoCapture(0)
        video_placeholder = st.empty()
        while True:
            ret, frame = cap.read()
            if not ret: break
            try:
                results = DeepFace.analyze(frame, actions=['emotion'], enforce_detection=False)
                if results:
                    emotion = results[0]['dominant_emotion']
                    st.write(f"Detected: {emotion}")
            except: pass
            video_placeholder.image(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            if st.button("Stop"): break
        cap.release()

# --- Dashboard Mode ---
else:
    st.title("📊 Wellness Dashboard")
    st.write("Welcome back, Kaviya.")
    st.line_chart(df.set_index("Time")[["Mood", "Activity"]])

st.sidebar.markdown("---")
st.sidebar.info("Mind & Motion Intelligence v2.0")
