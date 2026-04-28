// MAIN LIST LOADING SYSTEM
document.addEventListener("DOMContentLoaded", async () => { // Here from isLoggedIn
  // Card vars
  const cardlist = document.querySelector(".nikki-list");
  const loader = document.getElementById("loader");
  // Filter btn vars
  const tagBtns = document.querySelectorAll(".tag-btn"); //Use SelectorAll alright? for all class with corresponding name
  const sortBtns = document.querySelectorAll(".sort-btn");
  const allBtn = document.getElementById("allBtn");
  const newestBtn = document.getElementById("newestBtn");
  // Display btn vars
  const select = document.getElementById("table-size");
  const pageBtns = document.querySelectorAll(".pag-btn");
  const searchInput = document.getElementById("searchInput");
  // Loin btn vars
  const loginToggle = document.getElementById("login-toggle")
  const loginUsername = document.getElementById("loginUsername")
  const loginPassword = document.getElementById("loginPassword")
  const loginButton = document.getElementById("login-button")
  const logoutButton = document.getElementById("logout-button")
  // CRUD
  const addEntryButton = document.getElementById("entry-add-button");
  const formMenuOverlay = document.getElementById("form-overlay-id");
  const closeFormMenu = document.getElementById("form-close-button")

  // sortBtns.classList.add("tag-btn"); THIS DOES NOT WORK! .querySelectorAll RETURNS NODE LIST NOT SINGLE BUTTON Like you know you have many buttons using the same class
  sortBtns.forEach((sBtn) => {
    sBtn.classList.add("tag-btn");
  });

  // Check if logged in or not
  let isLoggedIn = false;  // starts as false or lese it became promise
  isLoggedIn = await checkAuth(); // You're inside DOMcontentloaded, add async to it or it won't work
  loadNikkicards(isLoggedIn);

  console.log(`Locked-in: ${isLoggedIn}`)

  async function checkAuth() {
    try {
      const res = await fetch('http://localhost:5000/api/admin/verify', { credentials: 'include' });
      const data = await res.json();
      return data.loggedIn ?? false;
    } catch(err){
      return false;
    }
  }

  // CRUD CONTROLS // - the rest is inside createCard() at bottom

  // Create entry
  if (isLoggedIn) addEntryButton.style.display = "block";

  addEntryButton.addEventListener("click", () => {
    formMenuOverlay.classList.toggle("open");
  });

  closeFormMenu.addEventListener("click", () => {
    formMenuOverlay.classList.toggle("open");
  })

  // CREATE FORM
  const formSubmitBtn = document.getElementById("entry-submit-button");
  const formSlug = document.getElementById("form-slug");
  const formTitle = document.getElementById("form-title");
  const formCD = document.getElementById("form-cd");
  const formPreview = document.getElementById("form-preview");
  const formTags = document.getElementById("form-tags");
  const formContent = document.getElementById("form-content");

  // Get maxjour for submit btn
  let maxJour = await getMaxJour();
  // Submit btn
  formSubmitBtn.addEventListener("click", async () => {
    // vars
    const slug = `jour${maxJour+1}`
    const title = formTitle.value;
    const create_date = new Date(formCD.value).toLocaleDateString('en-CA');
    const preview = formPreview.value;
    const tags = formTags.value
      .split(',')  // "dev, bullshit, test" --> ["dev", " bullshit", " test"]
      .map(tag => tag.trim())  // --> ["dev", "bullshit", "test"]
      .filter(tag => tag.length > 0); // removes empty strings if user types "dev,,test"
    const nikki_content =  formContent.value;

    await postForm({ slug, title, create_date, preview, tags, nikki_content});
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
  })

  ImageInput.addEventListener("change", () => { // change event won't stack like addEventListener does 
      const file = ImageInput.files[0];
      if (!file) return
      uploadImage(file);
  })

  // add via pasting
  formContent.addEventListener("paste", (event) => {
      const items = event.clipboardData.items;
      
      for (const item of items) { // Loop incase there's multiplie items
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          uploadImage(file);
        } else if (item.type === "text/plain"){ // Idk why I added this, just in case I guess? It didn't work anyways
          item.getAsString((text) => {
            if (text.match(/\.(jpg|jpeg|png|gif|webp)/i)) {
              const start = formContent.selectionStart;
              const end = formContent.selectionEnd;
              formContent.setRangeText(`<img src="${text}" style="width: 50%">`, start, end, 'end');
              event.preventDefault(); 
            }
          })
        }
      }
  })

  // add via drag n drop
  const dropArea = document.getElementById("form-content");
  // Don't follow the jeet and do foreach, id element won't work on foreach

  // Do this so when you drag in it won't be "🛇"
  dropArea.addEventListener("dragover", (event) => {
    event.preventDefault();
  })

  dropArea.addEventListener("drop", (event) => {
    const file = event.dataTransfer.files[0]; // Don't need item.getAsFile() here, you already have the file from dataTransfer.files[0]
    if (file && file.type.startsWith("image/")) {
      uploadImage(file);
    }
  })
  
  // POST image
  async function uploadImage (file) {
    const imageData = new FormData(); // creates an empty form like HTML form then put image data inside
    imageData.append("image", file); // The "image" string here matches the "image" in upload.single("image") in uploadRoute. 
    // That's how multer knows which field to look for in the multipart request. If you had named it formData.append("photo", file) you'd need upload.single("photo") instead. 
    try {
      const res = await fetch('http://localhost:5000/api/upload/nikki', {
        method: "POST",
        credentials: 'include',
        // no Content-Type header needed, the browser sets it automatically for multipart
        body: imageData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data);
      console.log(data.message);

      const start = formContent.selectionStart;
      const end = formContent.selectionEnd;
      formContent.setRangeText(`<img src="${data.data}" style="width: 50%">`, start, end, 'end');

    } catch(err) {
      displayError(err.message);
    }
  }
  
  // Get maxjour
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

  // POST form
  async function postForm(formData) {
    try {
      const res = await fetch('http://localhost:5000/api/nikki', {
        method: "POST",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data);
      console.log(data.message);
      loadNikkicards(isLoggedIn);
      formMenuOverlay.classList.toggle("open");
    } catch(err) {
      displayError(err.message);
    }
  }

  // EDIT BUTTON
  // For buttons, see at DOM factory.
  const EditMenuOverlay = document.getElementById("edit-overlay-id");
  const closeEditMenu = document.getElementById("edit-close-button");
  const saveEditBtn = document.getElementById("edit-submit-button");
  
  let editTitle = document.getElementById("edit-title");
  let editPreview = document.getElementById("edit-preview");
  let editTags = document.getElementById("edit-tags");

  closeEditMenu.addEventListener("click", () => {
    EditMenuOverlay.classList.toggle("open");
  })

  function openEditForm (entry){
    EditMenuOverlay.classList.toggle("open");
    console.log(`Editing ${entry.slug}`)

    editTitle.value = entry.title;
    editPreview.value = entry.preview;
    editTags.value = entry.tags;

    // saveEditBtn.addEventListener("click", () => { }) Don't fucking to it, it'll just stack the evenlistender pile so you're updating the previous one too
    saveEditBtn.onclick = async () => {
      const title = editTitle.value;
      // const slug = entry.slug you DON'T send it down, joi won't allow and const { slug } = req.params; in controller already knew it
      const preview = editPreview.value;
      const tags = editTags.value.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);

      await putEdit(entry.slug, { title, preview, tags });
    };
  };

  // PUT Edit
  async function putEdit(slug, editedData) {
    try {
      const res = await fetch(`http://localhost:5000/api/nikki/${slug}`, {
        method: "PUT",
        credentials: 'include',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(editedData),
      });

      const data = await res.json();

      if(!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data);
      console.log(data.message);
      loadNikkicards(isLoggedIn);
      EditMenuOverlay.classList.toggle("open");
      
    } catch(err) {
      displayError(err.message);
    }
  }

  // Delete button
  const deleteConfirmOverlay = document.getElementById("delete-overlay-id");
  const cancelDeleteBtn = document.getElementById("delete-cancel-button")
  const confirmDeleteBtn = document.getElementById("delete-confirm-button")
  
  cancelDeleteBtn.addEventListener("click", () => {
    deleteConfirmOverlay.classList.toggle("open");
  })

  function openDeleteConfirm (entry){
    deleteConfirmOverlay.classList.toggle("open");

    confirmDeleteBtn.onclick = async () => {
      await deleteEntry(entry.slug);
    }
  }

  // DELETE entry
  async function deleteEntry(slug) {
    try {
      const res = await fetch(`http://localhost:5000/api/nikki/${slug}`, {
        method: "DELETE",
        credentials: 'include',
      });

      const data = await res.json();

      if(!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data);
      console.log(data.message);
      loadNikkicards(isLoggedIn);
      deleteConfirmOverlay.classList.toggle("open");

    } catch(err) {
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
  })

  // POST login
  async function postLogin(inputUser, inputPass) {
    try {
      const res = await fetch('http://localhost:5000/api/admin', {
        method: "POST",
        credentials: 'include', // Important don't forgot!
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          username: inputUser,
          password: inputPass
        }),
      });

      const data = await res.json(); 

      if (!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data);
      console.log(data.message);
      window.location.reload(); 
      
    } catch (err) {
      displayError(err.message);
    }
  }

  // Logout stuff
  if (isLoggedIn) logoutButton.style.display = "block";

  logoutButton.addEventListener("click", () => {
    postLogout();
  })

  // POST logout
  async function postLogout() {
    try {
      const res = await fetch('http://localhost:5000/api/admin/logout', {
        method: "POST",
        credentials: 'include',
      });

      const data = await res.json();

      if(!res.ok) {
        throw new Error(data?.error || `Response status: ${res.status}`)
      }

      console.log(data.message);
      window.location.reload(); // Refresh page

    } catch (err) {
      displayError(err.message)
    }
  }

  // FETCHING AND STUFF LITERAL MAIN DATA FETCHER
  async function loadNikkicards(isLoggedIn) {
    try {
      // FETCHING
      loader.style.display = "block";
      /* LEGACY
      const res = await fetch("../../../content/nikki.json");
      if (!res.ok) throw new Error("Nikkis not found LOL");
      const data = await res.json();
      const entries = data.entries; // Note: data.entires(this thing is from json file not to be confused with new const entries)
      console.log(entries); // test

      const fullEntries = await Promise.all(
        //await Promise or else it'll feed [promise, promise, promise] into displayNikkis()
        entries.map(loadEntryFromMarkdown), // Manipulate each array 1 2 3
      );
      */
      const res = await fetch('http://localhost:5000/api/nikki', { credentials: 'include' } )
      if (!res.ok) throw new Error("Nikkis not found LOL");
      const dataLol = await res.json();
      const fullEntries = dataLol.data;

      // TAG AND SORT FILTER!!!
      let activeTag = "all";
      let activeSort = "newest"; //These are for centralized data, before this it was trapped in each private function(forEach) and were doing things on themself
      // I mean yeah everything and logic was inside each buttons not the new function below

      tagBtns.forEach((btn) => {
        //tagBtns isn't DOM because its from querySelectorAll so it's nodelist, basically array. So you should do this.
        btn.addEventListener("click", (event) => {
          //btn is private btw.                                                                           //Ex. data-lol = dataset.lol
          activeTag = event.currentTarget.dataset.tag; // This thing came from data-tag="all" in html file. Its data-tag which means dataset.tag

          //Unclick other stuff when clicking again
          tagBtns.forEach((b) => {
            return b.classList.remove("tag-btnClicked");
          });

          event.currentTarget.classList.add("tag-btnClicked"); //currentTarget is limited to event stuff only!
          currentPage = 1; // Re-click page button

          applyFilterAndSort(isLoggedIn); // Wonder why no var being passes down? because applyfilter function is also inside loadnikkis!
        }); // JS lets inner functions access variables from their parent function.
      });

      sortBtns.forEach((btn) => {
        btn.addEventListener("click", (event) => {
          activeSort = event.currentTarget.dataset.sort;

          sortBtns.forEach((b) => {
            b.classList.remove("tag-btnClicked"); //You don't acutally needs return here
          });

          event.currentTarget.classList.add("tag-btnClicked");

          applyFilterAndSort(isLoggedIn);
        });
      });

      // DISPLAY FILTER
      let currentPage = 1;
      let pageSize = 5;
      let totalPages = 1;
      let activeSearch = "";
      // Show entires
      select.addEventListener("change", () => {
        const val = select.value;
        pageSize = val === "all" ? "all" : parseInt(val);
        currentPage = 1; // Re-click page button

        applyFilterAndSort(isLoggedIn);
      });
      // Page shuffle
      pageBtns.forEach((btn) => {
        btn.addEventListener("click", ({ currentTarget }) => {
          if (currentTarget.value === "prev" && currentPage > 1) {
            currentPage--;
            applyFilterAndSort(isLoggedIn);
          } else if (currentTarget.value === "next" && currentPage < totalPages) {
            currentPage++;
            applyFilterAndSort(isLoggedIn);
          }
        });
      });
      // Entries search
      searchInput.addEventListener("input", () =>{
        const val = searchInput.value; //Every time the event fires, a new val is created inside that callback. It doesn’t “remember” the old one, so const works
        activeSearch = val.toLowerCase().trim(); // String(val) is unnecessary The value from an input is already a string
        applyFilterAndSort(isLoggedIn);
      })

      allBtn.click();
      newestBtn.click();

      // MAIN SORTING FUNCTION AND LET ME FUCKING SLEEP AHHHH
      function applyFilterAndSort(isLoggedIn) {
        let result = fullEntries;

        //TAG FILTER
        if (activeTag !== "all") {
          result = result.filter((entry) => {
            return entry.tags.includes(activeTag); //ALWAYS HAVE RETURN WHEN FUNCTION HAS {} OR ELSE IT RETURNS {} WHICH IS NOTHING!
          });
        }
        /*
        if (activeTag === "all") {
            result = fullEntries;
            return;
         }
         */ // DON'T FUCKING DO THIS BTW IT STOPS AT RETURN AND WON'T GO BELOW BUT CASE ABOVE IT RETURNS TO FILTER AND MOVE ON WITH LIFE
        // Use return only when you truly want to stop everything below it.

        //SORTING FILTER
        result = result.slice();

        if (activeSort === "newest") {
          result.sort((a, b) => b.nikki_id - a.nikki_id);
        } else if (activeSort === "oldest") {
          result.sort((a, b) => a.nikki_id - b.nikki_id);
        }

        // SEARCH FILTER
        if (activeSearch !== "") {
          result = result.filter((entry) => {
            const title = entry.title.toLowerCase();
            return title.includes(activeSearch);
          });
        }

        //PAGINATION!!!!
        if (pageSize === "all") {
          displayNikkis(result, isLoggedIn);
          console.log(`Showing ${pageSize} entries`);
        } else {
          //FYI result.length to know total entires
          const start = (currentPage - 1) * pageSize;
          const end = start + pageSize;

          const paginated = result.slice(start, end);
          console.log(`Showing ${pageSize} entries`);

          displayNikkis(paginated, isLoggedIn);
        }

        // PAGINATION BUTTONS
        totalPages = getTotalPages(result.length);

        updatePaginationButtons(totalPages, isLoggedIn);
      }

      // FOR PAGINATION BUTTONS
      function getTotalPages(resultLength) {
        if (pageSize === "all") return 1;
        return Math.ceil(resultLength / pageSize);
      }

      function updatePaginationButtons(totalPages, isLoggedIn) {
        const pageBtns = document.getElementById("pageslol");
        pageBtns.innerHTML = ""; //Do this always, because it'll load 2 times

        console.log(`Total pages: ${totalPages}`);

        // TRUNCATE PAGINATION
        const pages = [];
        const range = 1

        for (let i = 1; i <= totalPages; i++){ // Ay future me, this may looks confusing as hell but to make it easy only imagine each invidual number being passed down okay?
          // for exmaple: imagine currently the for loop are running 2nd time, so its number 2! the loop will be forever until it hits totapages number
          // It'll choose the only 1 condition that it met from various options below
          if (i === 1 || i === totalPages || (i >= currentPage - range && i <= currentPage + range)) {
            pages.push(i);
          } 
          else if (pages[pages.length - 1] !== "..."){
            pages.push("...");
          }
        }
       
        console.log(pages);

        // CREATE PAGE BUTTONS
        pages.forEach((val) => {
          pageBtns.appendChild(createPageBtns(val))//Indivuals will be passing down to the processing factory! Not a whole array but each one from array! until all of themdone!
        })

        function createPageBtns(val){
          let btn;

          // if (val === "...") return; don't add this here, it'll return undefined to appendChild which broke the system
          if (val === "...") {
            btn = document.createElement("button");
            btn.textContent = val;
            btn.classList.add("pag-btn");
            // Turns "..." into input
            btn.addEventListener("click", () => {
              const pageInput = document.createElement("input");
              pageInput.type = "number";
              pageInput.classList.add("page-input");

              pageInput.addEventListener("keydown", (event) =>{
                if (event.key === "Enter") {
                  const val = Number(pageInput.value);
                  if (val <= totalPages && val >= 1) currentPage = val;
                  applyFilterAndSort(isLoggedIn);
                }
              })

              pageInput.addEventListener("blur", () =>{ // For when click outside and turns back to normal "blur"
                pageInput.replaceWith(btn);
              })

              btn.replaceWith(pageInput);
              pageInput.focus() // So you don't have to click again.
            });
          
          } 
          else { // Normal buttons
            btn = document.createElement("button");
            btn.value = val;
            btn.textContent = val;
            btn.classList.add("pag-btn");

            btn.addEventListener("click", () => {
              currentPage = val; // We're implanting this function into every single generated button while loopin. .forEach doesn't work since btn isn't a list

              applyFilterAndSort(isLoggedIn);
            });

            if (val === currentPage) {
              // Make btn clicked
              btn.classList.add("pag-btnClicked");
            }
          }
          return btn; // VERY IMPORTANT!!!
        };

        // OLD SAMPLE: <button class="pag-btn" value="1">1</button>
        /*for (let i = 1; i <= totalPages; i++) {
          const btn = document.createElement("button");
          btn.value = i;
          btn.textContent = i;
          btn.classList.add("pag-btn");

          btn.addEventListener("click", () => {
            currentPage = i;

            applyFilterAndSort();
          });

          pageBtns.appendChild(btn);

          if (i === currentPage) {
            btn.classList.add("pag-btnClicked");
            console.log(`Current page: ${i}`);
          }
        } */
      }
    } catch (err) {
      if (err.name === 'TypeError') { // TypeError is what browsers throw when fetch fails due to network issues like server down, CORS blocked etc.
        displayError('Cannot reach server!');
    } else {
        displayError(err.message);
    }
    } finally {
      loader.style.display = "none";
    }
  }

  // FETCH TEMPLATE FROM MD AND FUCKING CONVERT RAHHH
  async function loadEntryFromMarkdown(entry) {
    //entry came from og json entries
    try {
      //fetch and convert
      const res = await fetch(`../../../content/nikki/${entry.slug}.md`);
      if (!res.ok) throw new Error("Missing md!");

      const raw = await res.text();

      //parsing basically turn into arrays of objects
      const parts = raw.split("---");
      const frontmatter = parts[1];
      const lines = frontmatter.trim().split("\n"); // from "a:b\nc:d" to ["a:b","c:d"]

      //new object creation!!
      const data = {};
      lines.forEach((line) => {
        //Imagine just [0] first array is coming like each you know? ex "x : y" from ["x : y", "a : b"] now we're splitting!
        const [key, ...rest] = line.split(":"); // Prevent extra ":" x is the key and y is rest
        const value = rest.join(":"); //Join behind main ":"
        data[key.trim()] = value.trim(); //Eh it just feeds into {} and automatically becomes {key : value}
      });
      // object merging! ...entry --> {whatever inside entry from .json} + {new from previous foreach!}
      return {
        ...entry,
        title: data.title,
        date: data.date,
        preview: data.preview,
        tags: JSON.parse(data.tags), //Do this since shit returned '[key : value]' before not [key : value]
      };
    } catch (err) {
      console.warn(`Missing md for ${entry.slug}`);
      return {
        ...entry,
      };
    }
  }

  //DISPLAY ERROR
  function displayError(message) {
    console.log(message);
  }

  // MAIN DISPLAY CARDSSS
  function displayNikkis(nikki, isLoggedIn) {
    //nikki came from const fullEntries at the first async function
    cardlist.innerHTML = "";

    nikki.forEach((entry, index) => { // index used to be isLoggedIn but it doesn't work because forEach thingy idk
      cardlist.appendChild(createCard(entry, isLoggedIn));
    });
   
    lucide.createIcons(); // or else the icons disappears lol
    /*
    nikki
      .slice() // make a copy so og doesn't mess up. Still works without it for some reason tho, so I think it's safe guard?
      .sort((a, b) => b.id - a.id) //Eh its reversing sorting, new at top old at bottom. tbh i don't really know how this works lol but at least its a template
      .forEach((entry) => {
        // entry is a single object from nikki array this will loop until all finished
        cardlist.appendChild(createCard(entry));
      });
      */ // Filter logic now handle these stuff, also buttons sort logic used to be here, IT WAS BAD because you know its unorganized and idk execute stuff twice?
  }

  // DOM FACTORY
  function createCard(entry, isLoggedIn) { // You need to pass it down bro
    const card = document.createElement("div");
    const cardLink = document.createElement('a');
    
    // date thing
    const date = entry.create_date
    const formattedDate = new Date(date).toLocaleDateString('en-CA');

    cardLink.href = `nikkipage.html?slug=${entry.slug}`;
    card.classList.add("nikki-card");
    cardLink.classList.add("nikki-link")

    // title
    const cardTitle = document.createElement("div");
    cardTitle.classList.add("NC-title");
    cardTitle.innerHTML = `
        <h2>${entry.title}</h2>
        <p class="NC-date">${formattedDate}</p>
    `;

    // content
    const cardContent = document.createElement("div");
    cardContent.classList.add("NC-content");
    cardContent.innerHTML = `
        <p style="text-indent: 2em;">${entry.preview}</p>
    `;

    const contentBottom = document.createElement("div");
    contentBottom.classList.add("NC-bottom-wrapper")

    let cardTagList = document.createElement("ul");
    cardTagList.classList.add("NC-taglist");
    entry.tags.forEach((tag) => {
      //I tried building .innerHTML <li> at first lol. Don't fucking do it, it'll just gonna replace the tag value until array loop is over
      const li = document.createElement("li");
      li.classList.add("NC-tag");
      li.textContent = tag.charAt(0).toUpperCase() + tag.slice(1);
      cardTagList.appendChild(li);
    });

    contentBottom.appendChild(cardTagList);

    // show CRUD
    if (isLoggedIn) {
      const crudBtns = document.createElement("div");
      crudBtns.classList.add("crud-btns-wrap")
      // lucide.createIcons(); Yeah just don't put it here, it'll spam loading and somehows only loaded 4 times

      // edit btn
      const crudEditButton = document.createElement("button");
      crudEditButton.classList.add("crud-btn")
      crudEditButton.value = "edit";
      const editIcon = document.createElement("i");
      editIcon.setAttribute("data-lucide", "pencil");
      crudEditButton.appendChild(editIcon);

      // delete btn
      const crudDeleteButton = document.createElement("button");
      crudDeleteButton.classList.add("crud-btn")
      crudDeleteButton.value = "delete";
      const deleteIcon = document.createElement("i");
      deleteIcon.setAttribute("data-lucide", "trash");
      crudDeleteButton.appendChild(deleteIcon);

      // build
      crudBtns.appendChild(crudEditButton);
      crudBtns.appendChild(crudDeleteButton);
      contentBottom.appendChild(crudBtns);

      // CRUD CONTROLS //
      
      // Edit Btn
      crudEditButton.addEventListener("click", (e) => {
        e.preventDefault();
        const currentEntry = entry
        openEditForm(currentEntry);
      });

      crudDeleteButton.addEventListener("click", (e) => {
        e.preventDefault();
        const currentEntry = entry
        openDeleteConfirm (currentEntry);
      });
    }

    cardContent.appendChild(contentBottom);

    card.appendChild(cardLink);
    card.appendChild(cardTitle);
    card.appendChild(cardContent);

    return card;
  }
});

/* HTML SAMPLE
<div class="nikki-card">
            <a class="nikki-link" href="../../404.html"></a>
            <div class="NC-title">
              <h2>Kaguya molested a bamboo today!</h2>
              <p class="NC-date">2/28/26</p>
            </div>
            <div class="NC-content">
              <p style="text-indent: 2em">
                ta ta ta take take take omg kaguya molested a fucking bamboo!
                wow wow wow wow wow WOW!
              </p>
              <div class="NC-bottom-wrapper">
                <ul class="NC-taglist">
                  <li class="NC-tag">Bullshit</li>
                 <li class="NC-tag">Test</li>
               </ul>
               <div class="crud-btns-wrap">
                <button class="crud-btn" value="edit">
                  <i data-lucide="pencil"></i>
                </button>
                <button class="crud-btn" value="delete">
                  <i data-lucide="trash"></i>
                </button>
                </div>
              </div>
            </div>
          </div>
*/
