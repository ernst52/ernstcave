// MAIN LIST LOADING SYSTEM
document.addEventListener("DOMContentLoaded", () => {
  const cardlist = document.querySelector(".nikki-list");
  const loader = document.getElementById("loader");

  loadNikkicards();

  // FETCHING AND STUFF LITERAL MAIN DATA FETCHER
  async function loadNikkicards() {
    try {
      loader.style.display = "block";

      const res = await fetch("../../js/nikki.json");
      if (!res.ok) throw new Error("Nikkis not found LOL");
      const data = await res.json();
      const entries = data.entries; // Note: data.entires(this thing is from json file not to be confused with new const entries)
      console.log(entries); // test

      const fullEntries = await Promise.all( //await Promise or else it'll feed [promise, promise, promise] into displayNikkis()
        entries.map(loadEntryFromMarkdown), // Manipulate each array 1 2 3
      );
      
      displayNikkis(fullEntries);

    } catch (err) {
      displayError(err.message);
    } finally {
      loader.style.display = "none";
    }
  }

  // FETCH TEMPLATE FROM MD AND FUCKING CONVERT RAHHH
  async function loadEntryFromMarkdown(entry) { //entry came from og json entries
    try {
      //fetch and convert
      const res = await fetch(`../../../content/nikki/${entry.slug}.md`);
      if (!res.ok) throw new Error('Missing md!');

      const raw = await res.text();
      
      //parsing basically turn into arrays of objects
      const parts = raw.split("---");
      const frontmatter = parts[1];
      const lines = frontmatter.trim().split("\n");

      //new object creation!!
      const data = {};
      lines.forEach((line) => {
        //Imagine just [0] first array is coming like each you know? ex "title : stuff" from ["x : y", "a : b"] now we're splitting!
        const [key, value] = line.split(":");
        data[key.trim()] = value.trim(); //Eh it just feeds into {} and automatically becomes {key : value}
      });
      // object merging! ...entry --> {whatever inside entry from .json} + {new from previous foreach!}
      return {
        ...entry,
        title: data.title,
        date: data.date,
        preview: data.preview,
      };

    } catch(err) {
        console.warn(`Missing md for ${entry.slug}`);
        return{
            ...entry
        };
    }
  };

  //DISPLAY ERROR
  function displayError(message) {
    console.log(message);
  }

  // MAIN DISPLAY CARDSSS
  function displayNikkis(nikki) {
    //nikki came from const fullEntries at the first async function
    cardlist.innerHTML = "";
    nikki
      .slice()
      .sort((a, b) => b.id - a.id) //Eh its reversing sorting, new at top old at bottom. tbh i don't really know how this works lol but at least its a template
      .forEach((entry) => {
        // entry is a single object from nikki array this will loop until all finished
        cardlist.appendChild(createCard(entry));
      });
  }

  // DOM FACTORY
  function createCard(entry) {
    const card = document.createElement("a");
    card.href = `nikkipage.html?slug=${entry.slug}`;
    card.classList.add("nikki-card");

    const cardTitle = document.createElement("div");
    cardTitle.classList.add("NC-title");
    cardTitle.innerHTML = `
        <h2>${entry.title}</h2>
        <p class="NC-date">${entry.date}</p>
    `;

    const cardContent = document.createElement("div");
    cardContent.classList.add("NC-content");
    cardContent.innerHTML = `
        <p style="text-indent: 2em;">${entry.preview}</p>
    `;

    card.appendChild(cardTitle);
    card.appendChild(cardContent);
    return card;
  }
});

/* HTML SAMPLE
<div class="nikki-list">
                <a class="nikki-card" href="../../404.html">
                    <div class="NC-title">
                        <h2>sample</h2>
                        <p class="NC-date">sample</p>
                    </div>
                    <div class="NC-content">
                        <p style="text-indent: 2em;">sample</p>
                    </div>
                </a>
            </div>
*/
