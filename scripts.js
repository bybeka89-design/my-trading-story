const preview = document.getElementById("preview");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const categorySelect = document.getElementById("categorySelect");
const videoTitleInput = document.getElementById("videoTitle");
const statusText = document.getElementById("statusText");
const dailyList = document.getElementById("dailyList");
const weeklyList = document.getElementById("weeklyList");

let mediaRecorder;
let recordedChunks = [];
let activeStream = null;
let db;

// 1. IndexedDB ዳታቤዝ መክፈት (ቪዲዮዎች እንዳይጠፉ)
const request = indexedDB.open("TradingVideoStudioDB", 1);

request.onupgradeneeded = function (e) {
    db = e.target.result;
    if (!db.objectStoreNames.contains("videos")) {
        db.createObjectStore("videos", { keyPath: "id", autoIncrement: true });
    }
};

request.onsuccess = function (e) {
    db = e.target.result;
    loadAllVideos(); // ገጹ ሲከፈት የተቀመጡ ቪዲዮዎችን በሙሉ አሳይ
};

// 2. ቪዲዮ መቅረጽ መጀመር (Start Recording)
startBtn.addEventListener("click", async () => {
    try {
        // ስክሪን እና ድምጽ ለመቅረጽ (ካሜራ ከፈለግህ getUserMedia መጠቀም ይቻላል)
        activeStream = await navigator.mediaDevices.getDisplayMedia({
            video: true,
            audio: true
        });

        preview.srcObject = activeStream;
        recordedChunks = [];

        mediaRecorder = new MediaRecorder(activeStream, { mimeType: "video/webm" });

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) {
                recordedChunks.push(e.data);
            }
        };

        // Stop ሲነካ ቪዲዮውን ወዲያውኑ Save አድርግ
        mediaRecorder.onstop = () => {
            const blob = new Blob(recordedChunks, { type: "video/webm" });
            const category = categorySelect.value; // 'daily' ወይም 'weekly'
            const title = videoTitleInput.value.trim() || `${category.toUpperCase()} - ${new Date().toLocaleTimeString()}`;

            saveVideoToDB({
                category: category,
                title: title,
                date: new Date().toLocaleDateString(),
                blob: blob
            });

            // ስክሪን ሼሪንግ አቁም
            activeStream.getTracks().forEach(track => track.stop());
            preview.srcObject = null;
            videoTitleInput.value = "";
            statusText.textContent = "በራሱ ተቀምጧል! (Auto-Saved Successfully)";
        };

        mediaRecorder.start();
        startBtn.disabled = true;
        stopBtn.disabled = false;
        statusText.textContent = "እየቀረጸ ነው... (Recording...)";
    } catch (err) {
        statusText.textContent = "ስህተት: ፍቃድ አልተሰጠም ወይም ተሰርዟል።";
        console.error(err);
    }
});

// 3. መቅረጽ ማቆም (Stop Recording)
stopBtn.addEventListener("click", () => {
    if (mediaRecorder && mediaRecorder.state !== "inactive") {
        mediaRecorder.stop();
        startBtn.disabled = false;
        stopBtn.disabled = true;
    }
});

// 4. ቪዲዮውን ዳታቤዝ ውስጥ ማስቀመጥ
function saveVideoToDB(videoData) {
    const transaction = db.transaction(["videos"], "readwrite");
    const store = transaction.objectStore("videos");
    const addRequest = store.add(videoData);

    addRequest.onsuccess = () => {
        loadAllVideos(); // ዝርዝሩን ወዲያውኑ አድስ (Refresh)
    };
}

// 5. ሁሉንም ቪዲዮዎች በየምድባቸው (Daily / Weekly) ማሳየት
function loadAllVideos() {
    dailyList.innerHTML = "";
    weeklyList.innerHTML = "";

    const transaction = db.transaction(["videos"], "readonly");
    const store = transaction.objectStore("videos");
    const getAllRequest = store.getAll();

    getAllRequest.onsuccess = () => {
        const videos = getAllRequest.result;

        videos.reverse().forEach((video) => {
            const videoURL = URL.createObjectURL(video.blob);
            const card = document.createElement("div");
            card.className = "video-card";

            card.innerHTML = `
                <div class="card-header">
                    <strong>${video.title} (${video.date})</strong>
                    <button class="delete-btn" onclick="deleteVideo(${video.id})">አጥፋ</button>
                </div>
                <video controls src="${videoURL}"></video>
            `;

            // ምድቡ 'daily' ከሆነ dailyList ውስጥ፣ 'weekly' ከሆነ weeklyList ውስጥ አስገባ
            if (video.category === "daily") {
                dailyList.appendChild(card);
            } else {
                weeklyList.appendChild(card);
            }
        });
    };
}

// 6. ቪዲዮ ማጥፊያ (Delete)
function deleteVideo(id) {
    const transaction = db.transaction(["videos"], "readwrite");
    const store = transaction.objectStore("videos");
    store.delete(id);

    transaction.oncomplete = () => {
        loadAllVideos();
    };
}
