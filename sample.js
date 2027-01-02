//Date
document.getElementById('date').textContent = new Date().toLocaleDateString('en-CA');

//AddQuotes
const addquote = [
    "You are never too old to set another goal",
    "Difficult roads lead to beautiful destinations"
];
async function getquote(){
    const quotes = document.getElementById('quote');
    try{
        const value = await fetch('https://dummyjson.com/quotes/random');
        if (!value.ok) throw new Error ("Failed");
            const data = await value.json();
            quotes.textContent = `"${data.quote}"`;         
    }
    catch(e){
        const getvalue = addquote[Math.floor(Math.random()*addquote.length)];
        quotes.textContent = `"${getvalue}"`; 
    }
     
};
getquote();

//HabitcardArray
function today(){
    return new Date().toLocaleDateString('en-CA');
}

function preday(value){
    const day = new Date();
    day.setDate(day.getDate() + value);
    return day.toLocaleDateString('en-CA');
}

let habits = [];

try{
    const gethabit = localStorage.getItem('habitly');
    if (gethabit) habits = JSON.parse(gethabit);
}
catch(e){
    habits = [];
}

habits = habits.map(h => ({ ...h, streak: h.streak || [] }));

if (habits.length === 0){
    habits = [
        {id: 1, image: "images/man.png", name: "Walking", streak: [preday(-1), today()]},
        {id: 2, image: "images/meditation.png" , name : "Meditate" , streak : [today()]},
        {id: 3, image: "images/weightlifter.png" , name : "Fitness" , streak : [preday(-2), preday(-1), today()]},        
        {id: 4, image: "images/stack-of-books.png" , name : "Reading" , streak : [preday(-1), today()]},
        {id: 5, image: "images/cycling.png" , name : "Cycling" , streak : [today()]}
    ];
    savehabits();
}

function savehabits(){
    try{
        localStorage.setItem('habitly', JSON.stringify(habits));
    }
    catch(e){
        console.log("Error");
    }
}

function calstreak(dates){
    let streak = 0;
    let date = new Date();
    if (!dates.includes(today())) date.setDate(date.getDate() - 1);
    while (true){
        let day = date.toLocaleDateString('en-CA');
        if (dates.includes(day)) {
            streak++;
            date.setDate(date.getDate() - 1);
        }
        else break;
    }
    return streak;
}

//renderhabit
function renderhabit(){
    const list = document.getElementById('habitcard_div');
    const thisday = today();
    list.innerHTML = "";

    document.getElementById('emptyState').style.display = habits.length === 0 ? 'block' : 'none';

    let filtered = habits;
    if (currentFilter === 'done') {
        filtered = habits.filter(h => h.streak.includes(thisday));
    } else if (currentFilter === 'pending') {
        filtered = habits.filter(h => !h.streak.includes(thisday));
    }

    
    filtered.forEach(hab => {
        const Done = hab.streak.includes(thisday);
        const streak = calstreak(hab.streak);
        const cards = document.createElement('div');
        cards.className = 'habit_card' + (Done ?' done' : '');
        cards.innerHTML = `
            <img src="${hab.image}" class="habit_image">
            <h2>${hab.name}</h2>
            <p>${streak} days streak</p>
            <button onclick="complete(${hab.id})">${Done ?' Reset' : 'Complete'}</button>
            <button onclick="delete_habit(${hab.id})">Delete</button>
        `;
        list.appendChild(cards);
        
    });
    updatestats();
    renderchart();
}    

let currentFilter = 'all';

document.querySelectorAll('.filter_btn').forEach(btn => {
    btn.onclick = () => {
        document.querySelectorAll('.filter_btn').forEach(x => x.classList.remove('selected'));
        btn.classList.add('selected');
        currentFilter = btn.dataset.filter;
        renderhabit();
    };
});

function renderchart(){
    const chart = document.getElementById('chart');
    chart.innerHTML = "";

    for (let i = 6; i >= 0; i--){
        const day = preday(-i);
        const done = habits.filter(h => h.streak.includes(day)).length;
        const percent = habits.length === 0 ? 0 : Math.round((done / habits.length) * 100);
        const label = new Date(day + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' });

        const wrap = document.createElement('div');
        wrap.className = 'bar-wrap';
        wrap.innerHTML = `
            <span>${percent}%</span>
            <div class="bar" style="height: ${percent}%"></div>
            <span>${label}</span>
        `;
        chart.appendChild(wrap);
    }
}


//complete Button
function complete(id){
    const hab = habits.find(val => val.id === id);
    const day = today();
    if (hab.streak.includes(day)) {
        hab.streak = hab.streak.filter(date => date !== day);
    } else {
        hab.streak.push(day);
    }
    savehabits();
    renderhabit();    
}

//Delete Button
function delete_habit(id){
    const hab = habits.find(val => val.id === id);
    if (confirm(`Confirm to remove "${hab.name}" from list?`)) {
        habits = habits.filter(val => val.id !== id);
    savehabits();
    renderhabit();
    }
}


const imagearray = [
    "images/diet.png",
    "images/drink-water.png",
    "images/exercise.png",
    "images/listen.png",
    "images/swimming.png",
    "images/cycling.png",
    "images/man.png",
    "images/meditation.png",
    "images/stack-of-books.png",
    "images/weightlifter.png",
    "images/clock.png"
];

let selectedimage = imagearray[0];

const emoji = document.getElementById('imageRow');
imagearray.forEach(image => {
    const btn = document.createElement('button');
    btn.innerHTML = `<img src ="${image}" class="emojiimage">`;
    btn.className = 'emoji-btn';
    btn.onclick = () => {
        document.querySelectorAll('.emoji-btn').forEach(x => x.classList.remove('selected'));
        btn.classList.add('selected');
        selectedimage = image;
    };
    emoji.appendChild(btn);
});


function addHabit() {
    const input = document.getElementById('habitInput');
    const err = document.getElementById('formError');
    err.style.color = "red";
    const name = input.value.trim();

    if (name === "") { err.textContent = "Please enter a habit name."; return; }
    if (habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
        err.textContent = "This habit already exists!"; return;
    }
    err.textContent = "";
    habits.push({ id: Date.now(), image: selectedimage, name: name, streak: [] });
    input.value = "";
    savehabits();
    renderhabit();
}

document.getElementById('addBtn').addEventListener('click', addHabit);
document.getElementById('habitInput').addEventListener('keydown', e => {
    if (e.key === 'Enter') addHabit();
});

function updatestats(){
    const done = habits.filter(h => h.streak.includes(today())).length;
    document.getElementById('doneToday').textContent = `${done}/${habits.length}`;

    let best = 0;
    habits.forEach(h => { best = Math.max(best, calstreak(h.streak)); });
    document.getElementById('bestStreak').textContent = best + " days";

    let total = habits.length * 7, doneWeek = 0;
    habits.forEach(h => {
        for (let i = 0; i < 7; i++) {
            if (h.streak.includes(preday(-i))) doneWeek++;
        }
    });
    document.getElementById('weekPercent').textContent = total === 0 ? "0%" : Math.round((doneWeek / total) * 100) + "%";
}

renderhabit();