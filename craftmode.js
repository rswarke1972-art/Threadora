
/**
 * Threadora — Craft Mode (mobile-friendly hands-busy mode)
 */
const ThreadoraCraftMode = (function () {
  let steps = [];
  let title = 'Craft Mode';
  let currentStep = 0;
  let active = false;
  let recognition = null;
  let voiceEnabled = false;
  let projectId = null;

  let mediaRecorder = null;
  let audioChunks = [];
  let isRecordingNote = false;
  let voiceNotes = [];

  function isActive() {
    return active;
  }

  function startTutorial(name, stepList, id) {
    title = name;
    steps = stepList || ['Get your materials ready.', 'Follow along at your own pace.', 'Enjoy your crafting!'];
    currentStep = 0;
    active = true;
    projectId = id || 'general';
    loadNotes();
    ThreadoraMobile.requestWakeLock();
  }

  function loadNotes() {
    voiceNotes = ThreadoraFirebase.getLocal('voice_notes_' + projectId, ThreadoraAuth.getUid()) || [];
  }

  function saveNotes() {
    ThreadoraFirebase.setLocal('voice_notes_' + projectId, voiceNotes, ThreadoraAuth.getUid());
  }

  function render(root) {
    if (!root) return;

    if (!steps.length) {
      steps = [
        'Welcome to Craft Mode! 📱',
        'Open any pattern or stitch and tap "Craft Mode".',
        'Use large buttons or say "Next" to advance.',
        'Your screen stays awake while you craft.'
      ];
      title = 'Craft Mode Guide';
      projectId = 'general';
      loadNotes();
    }

    const stepText = steps[currentStep] || 'All done! Great job! 🎉';
    const progress = ((currentStep + 1) / steps.length) * 100;

    root.innerHTML = `
      <div class="craftmode-active">
        <div class="view-header" style="padding:16px">
          <h1>${title}</h1>
          <p>Step ${currentStep + 1} of ${steps.length}</p>
          <div class="progress-bar" style="margin-top:12px">
            <div class="progress-fill" style="width:${progress}%"></div>
          </div>
        </div>
        <div class="craft-step-display card" style="margin:0 16px;border:none;box-shadow:var(--shadow)">
          ${stepText}
        </div>
        <div class="craft-voice-toggle ${voiceEnabled ? 'active' : ''}" id="voice-toggle">
          <span>🎤</span>
          <span>Voice Commands: ${voiceEnabled ? 'ON — say "Next" or "Previous"' : 'OFF — tap to enable'}</span>
        </div>
        
        <div class="card" style="margin:16px;padding:16px">
          <h3 style="margin-bottom:12px;font-family:var(--font-heading)">Voice Notes</h3>
          <div style="display:flex;gap:8px;margin-bottom:12px">
            <button type="button" class="btn ${isRecordingNote ? 'btn-primary' : 'btn-ghost'}" id="record-note-btn" style="flex:1">
              ${isRecordingNote ? '⏹ Stop Recording' : '🎙 Record Note'}
            </button>
          </div>
          <div id="notes-list" style="display:flex;flex-direction:column;gap:8px">
            ${voiceNotes.map(n => `
              <div style="display:flex;align-items:center;gap:8px;background:var(--white);padding:8px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)">
                <span style="font-size:0.8rem;color:var(--text-light);flex:1">Step ${n.step + 1}: ${new Date(n.date).toLocaleTimeString()}</span>
                <button type="button" class="btn btn-primary btn-sm play-note-btn" data-audio="${n.audioData}">▶</button>
                <button type="button" class="btn btn-ghost btn-sm delete-note-btn" data-id="${n.id}" style="color:#c0392b;border:none">❌</button>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="craft-controls">
          <button type="button" class="btn btn-ghost" id="craft-prev" ${currentStep === 0 ? 'disabled' : ''}>⬅ Previous</button>
          <button type="button" class="btn btn-primary" id="craft-next">${currentStep >= steps.length - 1 ? '✓ Finish' : '➡ Next Step'}</button>
        </div>
        <div style="padding:16px">
          <button type="button" class="btn btn-ghost btn-block" id="craft-exit">Exit Craft Mode</button>
        </div>
      </div>`;

    root.querySelector('#craft-prev')?.addEventListener('click', () => {
      if (currentStep > 0) {
        currentStep--;
        render(root);
      }
    });

    root.querySelector('#craft-next')?.addEventListener('click', () => {
      if (currentStep < steps.length - 1) {
        currentStep++;
        render(root);
      } else {
        ThreadoraApp.showToast('Tutorial complete! 🎉');
        active = false;
        stopVoice();
        ThreadoraMobile.releaseWakeLock();
        ThreadoraApp.navigate('home');
      }
    });

    root.querySelector('#craft-exit')?.addEventListener('click', () => {
      active = false;
      stopVoice();
      ThreadoraMobile.releaseWakeLock();
      ThreadoraApp.navigate('home');
    });

    root.querySelector('#voice-toggle')?.addEventListener('click', () => {
      voiceEnabled = !voiceEnabled;
      if (voiceEnabled) startVoice();
      else stopVoice();
      render(root);
    });

    root.querySelector('#record-note-btn')?.addEventListener('click', async () => {
      if (isRecordingNote) {
        mediaRecorder.stop();
        isRecordingNote = false;
        render(root);
      } else {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          mediaRecorder = new MediaRecorder(stream);
          audioChunks = [];
          mediaRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
          mediaRecorder.onstop = () => {
            const blob = new Blob(audioChunks, { type: 'audio/webm' });
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            reader.onloadend = () => {
              voiceNotes.push({ id: Date.now().toString(), step: currentStep, date: new Date().toISOString(), audioData: reader.result });
              saveNotes();
              render(root);
            };
            stream.getTracks().forEach(t => t.stop());
          };
          mediaRecorder.start();
          isRecordingNote = true;
          render(root);
        } catch (err) {
          ThreadoraApp.showToast('Microphone access denied or not available.');
        }
      }
    });

    root.querySelectorAll('.play-note-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const audio = new Audio(btn.dataset.audio);
        audio.play();
      });
    });

    root.querySelectorAll('.delete-note-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        if (confirm('Delete this voice note?')) {
          voiceNotes = voiceNotes.filter(n => n.id !== btn.dataset.id);
          saveNotes();
          render(root);
        }
      });
    });

    if (voiceEnabled && !recognition) startVoice();
  }

  function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return;

    stopVoice();
    recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      const last = event.results[event.results.length - 1][0].transcript.toLowerCase().trim();
      if (last.includes('next') || last.includes('forward')) {
        const root = document.getElementById('craftmode-root');
        if (currentStep < steps.length - 1) {
          currentStep++;
          render(root);
        }
      } else if (last.includes('previous') || last.includes('back')) {
        const root = document.getElementById('craftmode-root');
        if (currentStep > 0) {
          currentStep--;
          render(root);
        }
      }
    };

    recognition.onerror = () => { /* silent */ };

    recognition.onend = () => {
      if (voiceEnabled && active) {
        try { recognition.start(); } catch { /* ignore */ }
      }
    };

    try { recognition.start(); } catch { /* ignore */ }
  }

  function stopVoice() {
    voiceEnabled = false;
    if (recognition) {
      try { recognition.stop(); } catch { /* ignore */ }
      recognition = null;
    }
  }

  return { render, startTutorial, isActive };
})();
df174df857e2f7c611ffee223659f82a230b668b
