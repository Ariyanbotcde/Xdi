const { createCanvas, loadImage } = require('canvas');
const fs = require('fs-extra');
const path = require('path');
const axios = require("axios");

const SPECIAL_THREAD_ID = "100062655705183";

// --- ANIME AESTHETIC BACKGROUNDS (Imgur) ---
const backgroundImages = [
  "https://i.imgur.com/XVRFwns.jpeg",
  "https://i.imgur.com/DXXvgjb.png",
  "https://i.imgur.com/LwoDuzZ.jpeg",
  "https://i.imgur.com/mtSrSYh.jpeg",
  "https://i.imgur.com/IVvEBc4.jpeg",
  "https://i.imgur.com/uJcd1bf.jpeg",
  "https://i.imgur.com/8Qm8Z5Y.jpeg",
  "https://i.imgur.com/3yL0X0a.jpeg",
  "https://i.imgur.com/9z8v1Xk.jpeg"
];

// --- ANIME LOGO / STICKER ---
const animeLogos = [
  "https://i.imgur.com/2qWvQ2U.png",
  "https://i.imgur.com/5x2yK8m.png",
  "https://i.imgur.com/7Qk8k6c.png"
];

const botJoinImages = [
  "https://i.imgur.com/y5a5BBP.jpeg",
  "https://i.imgur.com/586Aq55.jpeg"
];

const backgroundCache = new Map();

async function loadImg(url) {
  if (backgroundCache.has(url)) return backgroundCache.get(url);
  try {
    const res = await axios.get(url, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" }, timeout: 8000 });
    const img = await loadImage(Buffer.from(res.data));
    backgroundCache.set(url, img);
    return img;
  } catch (e) { console.log("[WELCOME] img fail:", url); return null; }
}

async function drawProfile(ctx, imageUrl, x, y, size, borderColor) {
  const r = size / 2;
  try {
    const res = await axios.get(imageUrl, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" }, timeout: 8000 });
    const img = await loadImage(Buffer.from(res.data));
    ctx.save();
    ctx.shadowColor = borderColor; ctx.shadowBlur = 25;
    ctx.beginPath(); ctx.arc(x, y, r + 6, 0, Math.PI * 2); ctx.fillStyle = borderColor; ctx.fill();
    ctx.restore();
    ctx.save();
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip();
    ctx.drawImage(img, x - r, y - r, size, size);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, r + 2, 0, Math.PI * 2); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke();
    return true;
  } catch {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = '#1f2937'; ctx.fill();
    ctx.fillStyle = borderColor; ctx.font = `bold ${r}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('✦', x, y);
    return false;
  }
}

async function createWelcomeCard(gcImg, userImg, adderImg, userName, userNumber, threadName, adderName) {
  const W = 1200, H = 700;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  const bgUrl = backgroundImages[Math.floor(Math.random() * backgroundImages.length)];
  const bg = await loadImg(bgUrl);
  if (bg) ctx.drawImage(bg, 0, 0, W, H);
  else { const g = ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,"#ff2e9a"); g.addColorStop(1,"#7b2ff7"); ctx.fillStyle=g; ctx.fillRect(0,0,W,H); }

  ctx.fillStyle = "rgba(0,0,0,0.45)"; ctx.fillRect(0,0,W,H);
  const vign = ctx.createRadialGradient(W/2,H/2,100,W/2,H/2,700);
  vign.addColorStop(0,"rgba(255,46,154,0.15)"); vign.addColorStop(1,"rgba(0,0,0,0.55)");
  ctx.fillStyle = vign; ctx.fillRect(0,0,W,H);

  const logoUrl = animeLogos[Math.floor(Math.random() * animeLogos.length)];
  const logo = await loadImg(logoUrl);
  if (logo) {
    ctx.save(); ctx.globalAlpha = 0.95;
    ctx.beginPath(); ctx.arc(W-90, 90, 65, 0, Math.PI*2); ctx.clip();
    ctx.drawImage(logo, W-155, 25, 130, 130); ctx.restore();
    ctx.beginPath(); ctx.arc(W-90, 90, 65, 0, Math.PI*2); ctx.strokeStyle="#ff9ad5"; ctx.lineWidth=4; ctx.stroke();
  }

  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath(); ctx.roundRect(W/2-170, 18, 340, 42, 20); ctx.fill();
  ctx.fillStyle = "#ffd6f5"; ctx.font = 'bold 24px Arial'; ctx.textAlign="center";
  ctx.fillText("✦  ANIME • AESTHETIC  ✦", W/2, 47);

  await Promise.all([
    drawProfile(ctx, gcImg, W/2, 200, 200, "#ffffff"),
    drawProfile(ctx, userImg, 130, H-110, 150, "#ff2e9a"),
    drawProfile(ctx, adderImg, W-130, 110, 130, "#3b82f6")
  ]);

  ctx.fillStyle = "#fff"; ctx.font = "28px Arial";
  ctx.fillText("✨", 240, 120); ctx.fillText("🌸", W-240, 230); ctx.fillText("💖", 320, 320); ctx.fillText("🦋", W-320, 330);

  ctx.textAlign = "center";
  ctx.font = 'bold 36px Arial'; ctx.fillStyle = "#fff";
  ctx.fillText(threadName.slice(0,30), W/2, 350);

  const grad = ctx.createLinearGradient(W/2-200, 0, W/2+200, 0);
  grad.addColorStop(0,"#ff9ad5"); grad.addColorStop(0.5,"#fff"); grad.addColorStop(1,"#a78bfa");
  ctx.font = 'bold 78px Arial'; ctx.fillStyle = grad;
  ctx.fillText("WELCOME", W/2, 455);

  ctx.strokeStyle = "rgba(255,255,255,0.7)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(W/2-160, 478); ctx.lineTo(W/2+160, 478); ctx.stroke();

  ctx.font = 'bold 44px Arial'; ctx.fillStyle = "#ffd6f5";
  ctx.fillText(userName.slice(0,22), W/2, 530);

  ctx.font = 'bold 26px Arial'; ctx.fillStyle = "#e2e8f0";
  ctx.fillText(`Member #${userNumber}  •  Added by ${adderName}`, W/2, 575);

  ctx.fillStyle = "rgba(0,0,0,0.55)"; ctx.beginPath(); ctx.roundRect(180, 600, 840, 52, 25); ctx.fill();
  ctx.fillStyle = "#ff9ad5"; ctx.font = 'bold 24px Arial';
  ctx.fillText(`🌸 Power by ariYa'n boss • Welcome to ${threadName.slice(0,18)} 🌸`, W/2, 633);

  ctx.textAlign = "right"; ctx.font = '18px Arial'; ctx.fillStyle = "rgba(255,255,255,0.6)";
  ctx.fillText("© Power by ariYa'n boss", W-12, H-12);

  return canvas.toBuffer();
}

module.exports = {
  config: { name: "welcome", version: "3.0", author: "ariYa'n bb'z", category: "events" },
  onStart: async ({ threadsData, event, message, usersData, api }) => {
    if (event.logMessageType !== "log:subscribe") return;
    try {
      const threadID = event.threadID;
      const addedUser = event.logMessageData.addedParticipants[0];
      if (!addedUser) return;
      const addedUserId = addedUser.userFbId;
      const userName = addedUser.fullName;
      const botID = api.getCurrentUserID();
      const threadInfo = await threadsData.get(threadID) || {};
      const threadName = threadInfo.threadName || "Group";
      const memberCount = threadInfo.members ? (Array.isArray(threadInfo.members) ? threadInfo.members.length : Object.keys(threadInfo.members).length) : 1;

      // --- BOT JOIN ---
      if (addedUserId === botID) {
        try { await api.changeNickname("𓆩[ , ]𝐍𝐈𝐉𝐇𝐔𝐌 𝐂𝐇𝐀𝐓𝐁𝐎𝐓𓆪", threadID, botID); } catch {}
        let imageStream, botJoinImgPath;
        try {
          const url = botJoinImages[Math.floor(Math.random() * botJoinImages.length)];
          const r = await axios.get(url, { responseType: "arraybuffer", headers: { "User-Agent": "Mozilla/5.0" } });
          const tempDir = path.join(__dirname, '..', '..', 'temp'); await fs.ensureDir(tempDir);
          botJoinImgPath = path.join(tempDir, `bot_join_${Date.now()}.jpeg`);
          fs.writeFileSync(botJoinImgPath, Buffer.from(r.data));
          imageStream = fs.createReadStream(botJoinImgPath);
        } catch {}
        const payload = { body: `✨ 𝗕𝗢𝗧 𝗖𝗢𝗡𝗡𝗘𝗖𝗧𝗘𝗗 ✨\n──────────────────\n👋 হ্যালো BOT EXPOSED 𝐚𝐫𝐢𝐘𝐚'𝐧 𝐛𝐛'𝐳 \n\n🤖 আমি 𝗡𝗜𝗝𝗛𝗨𝗠 𝗕𝗢𝗧\n❤️ আমাকে গ্রুপে Add করার জন্য ধন্যবাদ\n\n──────────────────\n📌 𝗚𝗥𝗢𝗨𝗣 𝗜𝗡𝗙𝗢\n» 👥 𝗠𝗘𝗠𝗕𝗘𝗥𝗦 : ${memberCount}\n» 🤖 𝗣𝗥𝗘𝗙𝗜𝗫 : { , }\n\n──────────────────\n📖 𝗚𝗘𝗧 𝗦𝗧𝗔𝗥𝗧𝗘𝗗\n» /help — সকল কমান্ড দেখুন\n» call আপনার সমস্যা লেখুন\n─────────────────\n👑 𝗢𝗪𝗡𝗘𝗥 : 𝆠፝𝐚𝐫𝐢𝐘𝐚'𝐧 𝐛𝐛'𝐳\n\n🌸 Power by ariYa'n boss` };
        if (imageStream) payload.attachment = imageStream;
        await message.reply(payload);
        if (botJoinImgPath) setTimeout(() => { try{fs.unlinkSync(botJoinImgPath)}catch{} }, 5000);
        return;
      }

      // --- SPECIAL GROUP RULES ---
      if (String(threadID) === String(SPECIAL_THREAD_ID)) {
        return await message.reply({ body: `📢 Swagatam @${userName}\n\n『░⃟̎̎̎̎̐𝄞𝐅𝐑𝐈𝐄𝐍𝐃𝐒' 𝄟≛⃝𝐕𝐈𝐃𝐄𝐎≛⃝𝄟𝐁𝐎𝐗░⃟̎̎̎̎̐』\n\n📜 𝐕𝐈𝐃𝐄𝐎 𝐁𝐎𝐗 𝐑𝐔𝐋𝐄𝐒\n\n⚠️ গ্রুপে থাকলে নিচের নিয়মগুলো অবশ্যই মেনে চলতে হবে।\n\n1️⃣ শুধুমাত্র ভিডিও দেওয়া যাবে।\n2️⃣ ১৮+ বা অশ্লীল কোনো ভিডিও সম্পূর্ণ নিষিদ্ধ।\n3️⃣ অপ্রয়োজনীয় মেনশন (@) / স্পিকার দেওয়া নিষিদ্ধ।\n4️⃣ ইনবক্সে বিরক্ত করা যাবে না।\n5️⃣ গালাগালি, ঝগড়া, ধর্মীয়/রাজনৈতিক বিতর্ক নিষিদ্ধ।\n6️⃣ স্প্যাম / ফ্লাড নিষিদ্ধ।\n7️⃣ অন্য গ্রুপের প্রচার নিষিদ্ধ।\n8️⃣ ৫টি রিয়্যাক্ট ছাড়া ২য় ভিডিও নিষিদ্ধ।\n9️⃣ অ্যাডমিনের সিদ্ধান্ত মানতে হবে।\n🔟 সমস্যা হলে অ্যাডমিনকে জানাও।\n1️⃣1️⃣ নিয়ম ভঙ্গ করলে কিক।\n\n━━━━━━━━━━━━━━━━━━\n𝗢𝗪𝗡𝗘𝗥 ➜ 𝆠፝𝐚𝐫𝐢𝐘𝐚'𝐧 𝐛𝐛'𝐳\nPower by ariYa'n boss`, mentions: [{ tag: `@${userName}`, id: addedUserId }] });
      }

      // --- NORMAL WELCOME ---
      const adderId = event.author;
      const [userAvatar, adderAvatar, adderName] = await Promise.all([
        usersData.getAvatarUrl(addedUserId),
        usersData.getAvatarUrl(adderId),
        usersData.getName(adderId)
      ]);
      const groupImage = threadInfo.imageSrc || 'https://i.imgur.com/7Qk8k6c.png';
      const tempDir = path.join(__dirname, '..', '..', 'temp'); await fs.ensureDir(tempDir);

      try {
        const buf = await createWelcomeCard(groupImage, userAvatar, adderAvatar, userName, memberCount, threadName, adderName);
        const tempPath = path.join(tempDir, `welcome_${Date.now()}.png`);
        fs.writeFileSync(tempPath, buf);
        await message.reply({ body: `🌸 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 🌸\n━━━━━━━━━━━━\n🌷 𝐍𝐚𝐦𝐞: ${userName}\n🏷️ 𝐆𝐫𝐨𝐮𝐩: ${threadName}\n🔢 𝐌𝐞𝐦𝐛𝐞𝐫 #${memberCount}\n👤 𝐀𝐝𝐝𝐞𝐝 𝐛𝐲: ${adderName}\n━━━━━━━━━━━━\n✨ Power by ariYa'n boss 🦋`, attachment: fs.createReadStream(tempPath) });
        setTimeout(() => { try{fs.unlinkSync(tempPath)}catch{} }, 10000);
      } catch (cardErr) {
        console.log("[WELCOME] card fail, text only:", cardErr.message);
        await message.reply({ body: `🌸 𝐖𝐄𝐋𝐂𝐎𝐌𝐄 ${userName} 🌸\n🏷️ ${threadName} • Member #${memberCount}\n👤 Added by: ${adderName}\n🦋 Power by ariYa'n boss` });
      }

    } catch (error) {
      console.error("[Welcome error]:", error.message);
      try {
        const addedUser = event.logMessageData.addedParticipants[0];
        await message.send({ body: `🌸 𝐖𝐞𝐥𝐜𝐨𝐦𝐞 ${addedUser.fullName}! 🌸\nHave fun! 😊\nPower by ariYa'n boss` });
      } catch {}
    }
  }
};
