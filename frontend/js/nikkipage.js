const params = new URLSearchParams(window.location.search);
const slug = params.get('slug');

const nikkientry = document.getElementById('nikkientry');
const errorDOM = document.querySelector('.errorDisplay')

loadNikki();

async function loadNikki(){
    try{
        const res = await fetch(`../../../content/nikki/${slug}.md`);
        if (!res.ok) throw new Error('Nikki not found LOL');
        const raw = await res.text();
        const parts = raw.split('---'); //Becomes array like ---> ["", "format", "real md"]
        const nikki = parts[2];
        
        nikkientry.innerHTML = marked.parse(nikki);
    }
    catch(err){
        displayError(err.message);
    }
}

function displayError(message){
     
     nikkientry.textContent = '';

     const errorText= document.createElement('h1');
     const errorImg = document.createElement('img');

     errorImg.src = '../../assets/img/ui/emuach.jpg'
     errorText.textContent = message;


     errorDOM.appendChild(errorImg);
     errorDOM.appendChild(errorText);

}