document.addEventListener('DOMContentLoaded', async () => {
    const tokenInput = document.getElementById('token');
    const workspaceIdInput = document.getElementById('workspaceId');
    const saveBtn = document.getElementById('saveBtn');
    const statusEl = document.getElementById('status');

    // Load saved credentials when the popup opens
    chrome.storage.local.get(['extensionToken', 'workspaceId'], (result) => {
        if (result.extensionToken) {
            tokenInput.value = result.extensionToken;
        }
        if (result.workspaceId) {
            workspaceIdInput.value = result.workspaceId;
        }
    });

    // Save credentials when the button is clicked
    saveBtn.addEventListener('click', () => {
        const token = tokenInput.value;
        const workspaceId = workspaceIdInput.value;

        if (!token && !workspaceId) {
            statusEl.textContent = "Please fill in both fields.";
            statusEl.style.color = "red";
            return;
        }

        chrome.storage.local.set({ extensionToken: token, workspaceId: workspaceId }, () => {
            statusEl.textContent = "Credentials saved!";
            statusEl.style.color = "green";
        });
    });

    let [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ["content.js"]
    });
});
