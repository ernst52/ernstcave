const cardlist = document.querySelector('.nikki-list')
loadNikkicards();

async function loadNikkicards(){
    try{
        const res = await fetch("../../js/nikki.json");
        if (!res.ok) throw new Error("Nikkis not found LOL");
        const data = await res.json();
        const entries = data.entries;

        console.log(entries); // test

        displayNikkis(entries);
    }
    catch(err){
        displayError(err.message);
    }
}

function displayError(message){
    console.log(message);
}

function displayNikkis(nikki){
    console.log(nikki[0].preview); // test

    cardlist.innerHTML = '';
    nikki.forEach(entry =>{
        cardlist.appendChild(createCard(entry));
    })
    
   
}

// DOM FACTORY

function createCard(entry){
    const card = document.createElement('a')  ;
    card.href = "../../404.html";
    card.classList.add('nikki-card');

    const cardTitle = document.createElement('div');
    cardTitle.classList.add('NC-title');
    cardTitle.innerHTML = `
        <h2>${entry.title}</h2>
        <p class="NC-date">${entry.date}</p>
    `;

    const cardContent = document.createElement('div');
    cardContent.classList.add('NC-content');
    cardContent.innerHTML = `
        <p style="text-indent: 2em;">${entry.preview}</p>
    `;

    card.appendChild(cardTitle);
    card.appendChild(cardContent);
    return card;

}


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