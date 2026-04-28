const params = new URLSearchParams(window.location.search);
const slug = params.get("slug");
lucide.createIcons();

const nikkientry = document.getElementById("nikkientry");
const errorDOM = document.querySelector(".errorDisplay"); //Always have . on querySelector
let nikkiTitle = document.getElementById("nikki-title");
// Loin btn vars
const loginToggle = document.getElementById("login-toggle");
const loginUsername = document.getElementById("loginUsername");
const loginPassword = document.getElementById("loginPassword");
const loginButton = document.getElementById("login-button");
const logoutButton = document.getElementById("logout-button");

const minJour = 1; // These are for buttons
let isLoggedIn = false;
let maxJour;
init(); // Need it since didn't add DOM content loader lol
console.log(slug);

//NAV BTN
let jourNum = parseInt(slug.replace("jour", "")); //You could technically do slug[4] but it's soo baddd lol beause you could get jour-1 and it ended up reading the "-"

const prevBtn = document.getElementById("previous");
const nextBtn = document.getElementById("next");

prevBtn.addEventListener("click", () => changePage(-1));
nextBtn.addEventListener("click", () => changePage(1));

//FUNCTIONS
async function init() {
  //Make async functions load in order
  await loadNikki(slug); // Pass these guys down when first load so it knews the context
  maxJour = await getMaxJour();
  console.log(`maxjour: ${maxJour}`);
  updateNavBtn(jourNum); // Pass these guys down when first load so it knews the context
  isLoggedIn = await checkAuth();
  console.log(`locked-in: ${isLoggedIn}`);

  // Log in conditions
  if (isLoggedIn) logoutButton.style.display = "block";
  if (isLoggedIn) editContentBtn.style.display = "block";
}

async function checkAuth() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/verify", {
      credentials: "include",
    });
    const data = await res.json();
    return data.loggedIn ?? false;
  } catch (err) {
    return false;
  }
}

// CRUD
const editContentBtn = document.getElementById("entry-edit-button");
const saveEditBtn = document.getElementById("edit-confirm-button");
const cancelEditBtn = document.getElementById("edit-cancel-button");
const nikkiContent = document.getElementById("nikki-content");
const editContent = document.getElementById("edit-content");
const formContent = document.getElementById("edit-in-content");
const editButtons = document.getElementById("edit-button-wrappers");

// TUFF EDIT //
const sessionUploads = []; // For prevent orphan image

function openEdit(nikki_content, slug) {
  nikkiContent.classList.toggle("open");
  editContent.classList.toggle("open");
  editButtons.classList.toggle("open");

  formContent.value = nikki_content;
  saveEditBtn.onclick = async () => {
    const savedContent = formContent.value;
    // cleanup orphaned uploads
    for (const url of sessionUploads) {
        if (!savedContent.includes(url)) { // Basically means does savedContent NOT contain this url?
            const filename = url.split('/').pop(); // Simpler term If this URL isn’t in the saved list, grab its filename and tell the server to delete it.
            await fetch(`http://localhost:5000/api/upload/nikki/${filename}`, {
                method: 'DELETE',
                credentials: 'include'
            });
        }
    }
    sessionUploads.length = 0; // clear after save

    await patchEdit(savedContent, slug);
  };
}
// Cancel edit
cancelEditBtn.addEventListener("click", () => {
  nikkiContent.classList.toggle("open");
  editContent.classList.toggle("open");
  editButtons.classList.toggle("open");
});

// Preview form
const writeTab = document.getElementById("write-tab");
const previewTab = document.getElementById("preview-tab");
const formPreviewRender = document.getElementById("form-preview-render");

writeTab.addEventListener("click", () => {
  formContent.classList.remove("hidden");
  formPreviewRender.classList.add("hidden");
  writeTab.classList.add("active");
  previewTab.classList.remove("active");
});

previewTab.addEventListener("click", () => {
  formPreviewRender.innerHTML = marked.parse(formContent.value);
  formContent.classList.add("hidden");
  formPreviewRender.classList.remove("hidden");
  previewTab.classList.add("active");
  writeTab.classList.remove("active");
});

// Add Image
const attachImageBtn = document.getElementById("attach-image-btn");
const ImageInput = document.getElementById("image-input");

// add via button
attachImageBtn.addEventListener("click", () => {
  ImageInput.click();
});

ImageInput.addEventListener("change", () => {
  // change event won't stack like addEventListener does
  const file = ImageInput.files[0];
  if (!file) return;
  uploadImage(file);
});

// add via pasting
formContent.addEventListener("paste", (event) => {
  const items = event.clipboardData.items;

  for (const item of items) {
    // Loop incase there's multiplie items
    if (item.type.startsWith("image/")) {
      const file = item.getAsFile();
      uploadImage(file);
    } else if (item.type === "text/plain") {
      // Idk why I added this, just in case I guess? It didn't work anyways
      item.getAsString((text) => {
        if (text.match(/\.(jpg|jpeg|png|gif|webp)/i)) {
          const start = formContent.selectionStart;
          const end = formContent.selectionEnd;
          formContent.setRangeText(
            `<img src="${text}" style="width: 50%">`,
            start,
            end,
            "end",
          );
          event.preventDefault();
        }
      });
    }
  }
});

// add via drag n drop
const dropArea = document.getElementById("edit-in-content");
// Don't follow the jeet and do foreach, id element won't work on foreach

// Do this so when you drag in it won't be "🛇"
dropArea.addEventListener("dragover", (event) => {
  event.preventDefault();
});

dropArea.addEventListener("drop", (event) => {
  const file = event.dataTransfer.files[0]; // Don't need item.getAsFile() here, you already have the file from dataTransfer.files[0]
  if (file && file.type.startsWith("image/")) {
    uploadImage(file);
  }
});

// POST image
async function uploadImage(file) {
  const imageData = new FormData(); // creates an empty form like HTML form then put image data inside
  imageData.append("image", file); // The "image" string here matches the "image" in upload.single("image") in uploadRoute.
  // That's how multer knows which field to look for in the multipart request. If you had named it formData.append("photo", file) you'd need upload.single("photo") instead.
  try {
    const res = await fetch("http://localhost:5000/api/upload/nikki", {
      method: "POST",
      credentials: "include",
      // no Content-Type header needed, the browser sets it automatically for multipart
      body: imageData,
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || `Response status: ${res.status}`);
    }

    console.log(data);
    console.log(data.message);

    sessionUploads.push(data.data); // Stores image in sessionUploads, part of orphan prevention campaign

    const start = formContent.selectionStart;
    const end = formContent.selectionEnd;
    formContent.setRangeText(
      `<img src="${data.data}" style="width: 50%">`,
      start,
      end,
      "end",
    );
  } catch (err) {
    displayError(err.message);
  }
}

//PATCH edit
async function patchEdit(savedContent, slug) {
  try {
    const res = await fetch(`http://localhost:5000/api/nikki/${slug}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ nikki_content: savedContent }), // Wrap it like this since you didn't pass object down
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || `Response status: ${res.status}`);
    }

    console.log(data);
    console.log(data.message);
    loadNikki(slug);
    nikkiContent.classList.toggle("open");
    editContent.classList.toggle("open");
    editButtons.classList.toggle("open");
  } catch (err) {
    displayError(err.message);
  }
}

// LOGIN STUFF //

// Login Toggle
loginToggle.addEventListener("click", () => {
  document.getElementById("funny-box").classList.toggle("open");
});

// Login execute
let inputUser;
let inputPass;

loginButton.addEventListener("click", () => {
  inputUser = loginUsername.value;
  inputPass = loginPassword.value;

  postLogin(inputUser, inputPass);
});

// POST login
async function postLogin(inputUser, inputPass) {
  try {
    const res = await fetch("http://localhost:5000/api/admin", {
      method: "POST",
      credentials: "include", // Important don't forgot!
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: inputUser,
        password: inputPass,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || `Response status: ${res.status}`);
    }

    console.log(data);
    console.log(data.message);
    window.location.reload();
  } catch (err) {
    displayError(err.message);
  }
}

// Logout stuff

logoutButton.addEventListener("click", () => {
  postLogout();
});

// POST logout
async function postLogout() {
  try {
    const res = await fetch("http://localhost:5000/api/admin/logout", {
      method: "POST",
      credentials: "include",
    });

    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || `Response status: ${res.status}`);
    }

    console.log(data.message);
    window.location.reload(); // Refresh page
  } catch (err) {
    displayError(err.message);
  }
}

async function loadNikki(slug) {
  try {
    /* LEGACY
    const res = await fetch(`../../../content/nikki/${slug}.md`);
    if (!res.ok) throw new Error("Nikki not found LOL");
    const raw = await res.text();
    const parts = raw.split("---"); //Becomes array like ---> ["", "format", "real md"]
    const nikki = parts[2];
    */
    const res = await fetch(`http://localhost:5000/api/nikki/${slug}`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Nikki not found LOL");
    const dataLol = await res.json();
    const data = dataLol.data;
    const nikki = data.nikki_content;
    const currentSlug = data.slug;

    console.log(`current slug: ${currentSlug}`);
    nikkientry.innerHTML = marked.parse(nikki);

    editContentBtn.onclick = () => {
      openEdit(nikki, currentSlug);
    };
  } catch (err) {
    displayError(err.message);
  }
}

/* LEGACY
async function getMaxeJour() {
  try {
    // LEGACY 
    const res = await fetch("../../../content/nikki.json");
    if (!res.ok) throw new Error("JSON not found LOL");
    const data = await res.json();
    const entries = data.entries;
   // 
    const res = await fetch("http://localhost:5000/api/nikki", {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Data not found LOL");
    const dataLol = await res.json();
    const entries = dataLol.data;
    const jourEntries = entries.filter(
      (e) => e.slug && e.slug.startsWith("jour"),
    );
    // Something to keep in mind for later this could be a dedicated endpoint like GET /api/nikki/count or Postgres could just return MAX(nikki_id) directly.
    const max = Math.max(
      ...jourEntries.map((e) => parseInt(e.slug.replace("jour", ""))),
    );
    // For this if confuse, example below.
    // const mapExample = entries.map((e) => parseInt(e.slug.replace("jour", "")));
    // This will transform each entires and you get result like [ 1, 5, 12, 3, 20 ]
    // Then const max = Math.max(...mapExample) --> Gets the highest number in mapExample array!
    return max;
  } catch (err) {
    console.log(err.message);
  }
}
*/

async function getMaxJour() {
  try {
    const res = await fetch("http://localhost:5000/api/nikki/maxslug", {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Data not found LOL");
    const dataLol = await res.json();
    const max = dataLol.data;

    return max;
  } catch (err) {
    console.log(err.message);
  }
}

function displayError(message) {
  nikkientry.textContent = "";

  const errorText = document.createElement("h1");
  const errorImg = document.createElement("img");

  errorImg.src = "../../assets/img/ui/emuach.jpg";
  errorText.textContent = message;

  errorDOM.appendChild(errorImg);
  errorDOM.appendChild(errorText);
}

function updateNavBtn(jourNum) {
  const prevBtn = document.getElementById("previous");
  const nextBtn = document.getElementById("next");
  // Reset with first loaded
  prevBtn.disabled = false;
  nextBtn.disabled = false;
  prevBtn.classList.remove("nav-btnDis");
  nextBtn.classList.remove("nav-btnDis");

  if (jourNum === minJour) {
    console.log("you are on the first page saar");
    prevBtn.classList.toggle("nav-btnDis");
    prevBtn.disabled = true;
  }

  if (jourNum === maxJour) {
    console.log("you are on the last page saar");
    nextBtn.classList.toggle("nav-btnDis");
    nextBtn.disabled = true;
  }
}

async function changePage(page) {
  jourNum += page;
  await loadNikki(`jour${jourNum}`); // It passes back the parameter
  updateNavBtn(jourNum);
}
