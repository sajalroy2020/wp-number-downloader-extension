"use strict";

(function () {
  if (document.getElementById("wa-download-btn")) return;

  let btn = document.createElement("button");
  btn.id = "wa-download-btn";
  btn.innerText = "⬇ Download Numbers";
  btn.style.position = "fixed";
  // btn.style.bottom = "20px";
  btn.style.top = "31px";
  btn.style.left = "580px";
  // btn.style.right = "20px";
  btn.style.zIndex = "9999";
  btn.style.background = "#25D366";
  btn.style.color = "white";
  btn.style.padding = "7px 10px";
  btn.style.border = "none";
  btn.style.borderRadius = "4px";
  btn.style.fontSize = "13px";
  btn.style.cursor = "pointer";
  btn.style.boxShadow = "0 2px 6px rgba(0,0,0,0.3)";
  document.body.appendChild(btn);

  function downloadCSV(data) {
    const rows = [["Number"]];
    data.forEach(c => rows.push([c.number]));
    let csvContent = rows.map(e => e.join(",")).join("\n");

    let blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    let url = URL.createObjectURL(blob);

    let a = document.createElement("a");
    a.href = url;
    a.download = "whatsapp-contacts.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function contactImport(token, workspaceId, groupName, contacts) {
    // Create the payload for the API call
    const payload = {
      name: groupName,
      contacts: contacts,
    };

    await new Promise(resolve => setTimeout(resolve, 3000));

    try {
      let res = await fetch(`http://127.0.0.1:8000/api/v3/workspaces/${workspaceId}/contact-imports/extension-contacts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify(payload)
      });

      if (!res.ok) {
      const errorData = await res.json();
      throw new Error(`API Error: ${res.status} ${res.statusText}`, { cause: errorData });
      }
      
      let data = await res.json();
      if (data.status === 200) {
      return true; 
      }
      
    } catch (err) {
      alert(err.cause?.message || err.message);
      return false;
    } finally {
      // Restore button state
      btn.disabled = false;
      btn.innerText = "⬇ Download Numbers";
    }
  }

  function getGroupName() {
    let groupNameEl = document.querySelector("div[data-testid='conversation-title'] span[title]");
    
    // If the above selector works, return the title text.
    if (groupNameEl) {
        return groupNameEl.textContent.trim();
    }
    
    // Fallback to a slightly different pattern for the title, if the first one fails
    let altNameEl = document.querySelector("span[data-testid='conversation-info-header-title']");
    if (altNameEl) {
        return altNameEl.textContent.trim();
    }

    // A final, very generic fallback (less reliable)
    let finalFallback = document.querySelector("header span[dir='auto']");
    if (finalFallback && finalFallback.textContent.trim() !== "") {
        return finalFallback.textContent.trim();
    }

    return "";
  }

  btn.addEventListener("click", async () => {

    btn.disabled = true;
    btn.innerText = "⏳ Importing...";

    try {
      let groupName = getGroupName();

      const credentials = await new Promise(resolve => {
          chrome.storage.local.get(['extensionToken', 'workspaceId'], resolve);
      });
      const { extensionToken, workspaceId } = credentials;

      if (!extensionToken){
        // Restore button state
        btn.disabled = false;
        btn.innerText = "⬇ Download Numbers";
        alert("❌ Your Token is required!");
        return;
      }
      if (!workspaceId){
        // Restore button state
        btn.disabled = false;
        btn.innerText = "⬇ Download Numbers";
        alert("❌ Your workspace id required!");
        return;
      }

      // get contacts from whatsapp
      let contacts = [];
      // Get participant names from group info panel
      let participantEls = document.querySelectorAll("div[role='button'] span[title]");

      participantEls.forEach(el => {
          let rawTitle = el.getAttribute("title") || ""; // fallback empty string

          let matches = rawTitle.match(/\+\d[\d\s()-]{6,}\d/g) || [];
          matches.forEach(num => {
              contacts.push(num.replace(/[()\s-]/g, ""));
          }); 

      });

      if (contacts.length === 0) {
        // Restore button state
        btn.disabled = false;
        btn.innerText = "⬇ Download Numbers";
        alert("⚠️ Open a group → click on the group name (info panel) → then press the button.");
        return;
      }

      let isValid = await contactImport(extensionToken, workspaceId, groupName, contacts);      
      if (!isValid) {
        // Restore button state
        btn.disabled = false;
        btn.innerText = "⬇ Download Numbers";
        return;
      }
      // downloadCSV(contacts);

      alert(`✅ Numbers imported successfully`);
      // Restore button state
      btn.disabled = false;
      btn.innerText = "⬇ Download Numbers";
    } catch (err) {
      // console.error("Error:", err);
      alert("❌ Failed to extract contacts.");
    }
  });
  
})();

