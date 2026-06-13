/**
 * Threadora — Settings & Reminders
 */
const ThreadoraSettings = (function () {
  let settings = {
    remindersEnabled: false,
    reminderTime: '18:00',
    reminderFrequency: 'daily',
    reminderText: 'Time to crochet. One stitch at a time!'
  };

  async function load(uid) {
    const data = await ThreadoraFirebase.loadUserData(uid, 'settings');
    if (data) settings = { ...settings, ...data };
  }

  async function save(uid) {
    await ThreadoraFirebase.saveUserData(uid, 'settings', settings);
  }

  async function requestNotificationPermission() {
    if (!('Notification' in window)) {
      ThreadoraApp.showToast('Notifications not supported on this browser.');
      return false;
    }
    if (Notification.permission === 'granted') return true;
    if (Notification.permission !== 'denied') {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  }

  function scheduleReminder() {
    if (!settings.remindersEnabled || Notification.permission !== 'granted') return;
    
    // In a real PWA, we'd use the Web Push API or Background Sync.
    // For this prototype, we'll use a simple interval checking the time.
    if (window.reminderInterval) clearInterval(window.reminderInterval);
    
    window.reminderInterval = setInterval(() => {
      const now = new Date();
      const currentString = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      
      const lastShownDate = localStorage.getItem('threadora_last_reminder');
      const todayString = now.toDateString();

      if (currentString === settings.reminderTime && lastShownDate !== todayString) {
        new Notification('Threadora', {
          body: settings.reminderText,
          icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">🧶</text></svg>'
        });
        localStorage.setItem('threadora_last_reminder', todayString);
      }
    }, 60000); // Check every minute
  }

  function render(root) {
    if (!root) return;

    root.innerHTML = `
      <div class="card">
        <h3 class="card-title">Daily Craft Reminders</h3>
        <p style="font-size:0.9rem;color:var(--text-light);margin-bottom:16px">Set a gentle nudge to keep up your stitch streak.</p>
        
        <form id="settings-form" class="tool-form">
          <label style="display:flex;align-items:center;gap:8px;font-size:1rem;margin-bottom:16px;cursor:pointer">
            <input type="checkbox" id="set-reminders-enabled" style="width:24px;height:24px;accent-color:var(--dusty-rose)" ${settings.remindersEnabled ? 'checked' : ''}>
            Enable Push Notifications
          </label>
          
          <div id="reminder-options" class="${settings.remindersEnabled ? '' : 'hidden'}">
            <div class="grid-2">
              <div>
                <label>Time</label>
                <input type="time" id="set-reminder-time" value="${settings.reminderTime}" required style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)">
              </div>
              <div>
                <label>Frequency</label>
                <select id="set-reminder-freq" style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)">
                  <option value="daily" ${settings.reminderFrequency === 'daily' ? 'selected' : ''}>Daily</option>
                  <option value="weekends" ${settings.reminderFrequency === 'weekends' ? 'selected' : ''}>Weekends Only</option>
                </select>
              </div>
              <div style="grid-column: 1 / -1">
                <label>Message</label>
                <input type="text" id="set-reminder-text" value="${settings.reminderText}" placeholder="e.g. Time to craft!" required style="width:100%;padding:12px;border-radius:var(--radius-sm);border:1px solid var(--dusty-rose)">
              </div>
            </div>
          </div>
          
          <button type="submit" class="btn btn-primary btn-block" style="margin-top:20px">Save Settings</button>
        </form>
      </div>
    `;

    const checkbox = root.querySelector('#set-reminders-enabled');
    const options = root.querySelector('#reminder-options');

    checkbox?.addEventListener('change', async (e) => {
      if (checkbox.checked) {
        const granted = await requestNotificationPermission();
        if (!granted) {
          checkbox.checked = false;
          return;
        }
        options.classList.remove('hidden');
      } else {
        options.classList.add('hidden');
      }
    });

    root.querySelector('#settings-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      settings.remindersEnabled = checkbox.checked;
      settings.reminderTime = root.querySelector('#set-reminder-time').value;
      settings.reminderFrequency = root.querySelector('#set-reminder-freq').value;
      settings.reminderText = root.querySelector('#set-reminder-text').value;
      
      await save(ThreadoraAuth.getUid());
      scheduleReminder();
      ThreadoraApp.showToast('Settings saved successfully! ✅');
    });
  }

  return { load, save, render, scheduleReminder };
})();
