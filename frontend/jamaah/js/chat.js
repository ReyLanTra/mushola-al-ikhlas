const token = localStorage.token;
const socket = io("https://al-ikhlas.reyzar.my.id", {
  auth: { token }
});

let targetId = null;
let targetRole = null;

function loadChat(){
  fetch(`/api/chat/${targetRole}/${targetId}`,{
    headers:{Authorization:"Bearer "+token}
  })
  .then(r=>r.json())
  .then(data=>{
    chat.innerHTML = data.map(m=>`
      <div class="${m.sender_id==targetId?'other':'me'}">
        ${m.message}
      </div>
    `).join("");
  });
}

function send(){
  targetId = targetIdInput.value;
  targetRole = targetRoleSelect.value;

  socket.emit("send-message",{
    receiver_id: targetId,
    receiver_role: targetRole,
    message: msg.value
  });

  chat.innerHTML += `<div class="me">${msg.value}</div>`;
  msg.value="";
}

socket.on("receive-message", data => {
  chat.innerHTML += `<div class="other">${data.message}</div>`;
});
