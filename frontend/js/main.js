/*
fetch(".../markdowns/content.md")
  .then(res => res.text())
  .then(md => {
    const html = marked.parse(md)
    document.getElementById("jour").innerHTML = html
  })
*/ // Promise Sample
// res = response

const kiss = document.querySelector('.kiss');
const errorDOM = document.querySelector('.errorDisplay');
const jour = document.getElementById("jour");

async function loadMarkdown(){
    try{
        const res = await fetch("../content/nikki/jour1.md")
        if(!res.ok) throw new Error("Markdown not found LOL")
        const md = await res.text()
        jour.innerHTML = marked.parse(md)
    } 
    catch(err){
        displayError(err.message)
    }
}

function displayError(message){
    const errorDisplay = document.createElement('h1')
    errorDisplay.textContent = message;
    errorDisplay.classList.add("errorDisplay");
    
    kiss.style.display = 'block';
    jour.textContent = "";
    errorDOM.appendChild(errorDisplay);
}

loadMarkdown();