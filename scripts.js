(function () {
    const DB_NAME = "TradingVideoStudioDB";
    const STORE_NAME = "videos";
    let db = null;
    let mediaRecorder = null;
    let recordedChunks = [];
    let activeStream = null;

    function openDB(callback) {
        const req = indexedDB.open(DB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const database = e.target.result;
            if (!database.objectStoreNames.contains(STORE_NAME)) {
                database.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
            }
        };
        req.onsuccess = (e) => {
            db = e.target.result;
            if (callback) callback();
        };
    }

    function saveVideo(category, title, blob, onDone) {
        const tx = db.transaction([STORE_NAME], "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.add({
            category: category, // "daily" ወይም "weekly"
            title: title,
            date: new Date().toLocaleDateString(),
            blob: blob
        });
        tx.oncomplete = () => {
            if (onDone) onDone();
        };
    }

    function deleteVideo(id, onDone) {
        const tx = db.transaction([STORE_NAME], "readwrite");
        const store = tx.objectStore(STORE_NAME);
        store.delete(id);
        tx.oncomplete = () => {
            if (onDone) onDone();
        };
    }

    function renderLists(dailyEl, weeklyEl) {
        if (!db || !dailyEl || !weeklyEl) return;
        dailyEl.innerHTML = "";
        weeklyEl.innerHTML = "";

        const tx = db.transaction([STORE_NAME], "readonly");
        const store = tx.objectStore(STORE_NAME);
        const req = store.getAll();

        req.onsuccess = () => {
            const items = (req.result || []).slice().reverse();
            items.forEach((item) => {
                const url = URL.createObjectURL(item.blob);
                const card = document.createElement("div");
                card.className = "mts-video-card";

                const header = document.createElement("div");
                header.className = "mts-video-header";

                const title = document.createElement("strong");
                title.textContent = `${item.title} (${item.date})`;

                const delBtn = document.createElement("button");
                delBtn.type = "button";
                delBtn.textContent = "አጥፋ";
                delBtn.className = "mts-del-btn";
                delBtn.addEventListener("click", () => {
                    deleteVideo(item.id, () => renderLists(dailyEl, weeklyEl));
                });

                const video = document.createElement("video");
                video.controls = true;
                video.src = url;

                header.appendChild(title);
                header.appendChild(delBtn);
                card.appendChild(header);
                card.appendChild(video);

                if (item.category === "weekly") {
                    weeklyEl.appendChild(card);
                } else {
                    dailyEl.appendChild(card);
                }
            });
        };
    }

    function initVideoStudio(config) {
        const preview = document.getElementById(config.previewId || "mtsPreview");
        const startBtn = document.getElementById(config.startBtnId || "mtsStartBtn");
        const stopBtn = document.getElementById(config.stopBtnId || "mtsStopBtn");
        const categorySel = document.getElementById(config.categoryId || "mtsCategory");
        const titleInput = document.getElementById(config.titleId || "mtsTitle");
        const statusEl = document.getElementById(config.statusId || "mtsStatus");
        const dailyEl = document.getElementById(config.dailyListId || "mtsDailyList");
        const weeklyEl = document.getElementById(config.weeklyListId || "mtsWeeklyList");

        if (!startBtn || !stopBtn || !dailyEl || !weeklyEl) return;

        openDB(() => renderLists(dailyEl, weeklyEl));

        startBtn.addEventListener("click", async () => {
            try {
                activeStream = await navigator.mediaDevices.getDisplayMedia({
                    video: true,
                    audio: true
                });
                if (preview) preview.srcObject = activeStream;
                recordedChunks = [];

                mediaRecorder = new MediaRecorder(activeStream, { mimeType: "video/webm" });
                mediaRecorder.ondataavailable = (e) => {
                    if (e.data && e.data.size > 0) recordedChunks.push(e.data);
                };

                mediaRecorder.onstop = () => {
                    const blob = new Blob(recordedChunks, { type: "video/webm" });
                    const category = categorySel ? categorySel.value : "daily";
                    const title =
                        (titleInput && titleInput.value.trim()) ||
                        `${category.toUpperCase()} - ${new Date().toLocaleTimeString()}`;

                    saveVideo(category, title, blob, () => {
                        renderLists(dailyEl, weeklyEl);
                        if (statusEl) statusEl.textContent = "በራሱ ተቀምጧል! (Auto-Saved)";
                    });

                    if (activeStream) {
                        activeStream.getTracks().forEach((t) => t.stop());
                        activeStream = null;
                    }
                    if (preview) preview.srcObject = null;
                    if (titleInput) titleInput.value = "";
                };

                mediaRecorder.start();
                startBtn.disabled = true;
                stopBtn.disabled = false;
                if (statusEl) statusEl.textContent = "እየቀረጸ ነው...";
            } catch (err) {
                if (statusEl) statusEl.textContent = "ፍቃድ አልተሰጠም ወይም ተሰርዟል።";
            }
        });

        stopBtn.addEventListener("click", () => {
            if (mediaRecorder && mediaRecorder.state !== "inactive") {
                mediaRecorder.stop();
                startBtn.disabled = false;
                stopBtn.disabled = true;
            }
        });
    }

    window.initVideoStudio = initVideoStudio;
})();
