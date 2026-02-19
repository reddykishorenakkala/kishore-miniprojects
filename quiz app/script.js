// Quiz Data
const quizData = {
    general: [
        { question: "What is the capital of France?", answers: ["London", "Berlin", "Paris", "Madrid"], correct: 2, hint: "City of lights" },
        { question: "Which planet is known as the Red Planet?", answers: ["Venus", "Mars", "Jupiter", "Saturn"], correct: 1, hint: "Roman god of war" },
        { question: "Who painted the Mona Lisa?", answers: ["Vincent van Gogh", "Pablo Picasso", "Leonardo da Vinci", "Michelangelo"], correct: 2, hint: "Italian Renaissance artist" },
        { question: "What is the largest ocean on Earth?", answers: ["Atlantic", "Indian", "Arctic", "Pacific"], correct: 3, hint: "Covers about 30% of Earth's surface" },
        { question: "How many continents are there?", answers: ["5", "6", "7", "8"], correct: 2, hint: "Africa, Antarctica, Asia..." },
        { question: "What is the smallest country in the world?", answers: ["Monaco", "Vatican City", "San Marino", "Liechtenstein"], correct: 1, hint: "Home of the Pope" },
        { question: "Which element has the chemical symbol 'Au'?", answers: ["Silver", "Gold", "Copper", "Iron"], correct: 1, hint: "Precious metal" },
        { question: "How many colors are in a rainbow?", answers: ["5", "6", "7", "8"], correct: 2, hint: "ROY G. BIV" },
        { question: "What is the tallest mountain in the world?", answers: ["K2", "Kangchenjunga", "Mount Everest", "Lhotse"], correct: 2, hint: "Located in the Himalayas" },
        { question: "Which country is home to the kangaroo?", answers: ["New Zealand", "South Africa", "Australia", "Brazil"], correct: 2, hint: "Down under" },
        { question: "What is the largest mammal in the world?", answers: ["African Elephant", "Blue Whale", "Giraffe", "Polar Bear"], correct: 1, hint: "Lives in the ocean" },
        { question: "How many sides does a hexagon have?", answers: ["5", "6", "7", "8"], correct: 1, hint: "Hex means six" },
        { question: "What is the fastest land animal?", answers: ["Lion", "Cheetah", "Leopard", "Gazelle"], correct: 1, hint: "Can reach 70 mph" },
        { question: "Which gas do plants absorb from the atmosphere?", answers: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"], correct: 2, hint: "Used in photosynthesis" },
        { question: "How many days are in a leap year?", answers: ["364", "365", "366", "367"], correct: 2, hint: "February gets an extra day" },
        { question: "What is the currency of Japan?", answers: ["Yuan", "Won", "Yen", "Rupee"], correct: 2, hint: "Starts with Y" },
        { question: "Which musical instrument has 88 keys?", answers: ["Organ", "Piano", "Accordion", "Harpsichord"], correct: 1, hint: "Black and white keys" },
        { question: "What is the largest desert in the world?", answers: ["Sahara", "Arabian", "Gobi", "Antarctic"], correct: 3, hint: "Surprisingly cold" },
        { question: "How many legs does a spider have?", answers: ["6", "8", "10", "12"], correct: 1, hint: "Not an insect" },
        { question: "What is the boiling point of water in Celsius?", answers: ["90°", "95°", "100°", "105°"], correct: 2, hint: "Three digits" }
    ],
    science: [
        { question: "What is the center of an atom called?", answers: ["Electron", "Proton", "Nucleus", "Neutron"], correct: 2, hint: "Core of the atom" },
        { question: "What is H2O commonly known as?", answers: ["Oxygen", "Hydrogen", "Water", "Carbon Dioxide"], correct: 2, hint: "Essential for life" },
        { question: "How many bones are in the human body?", answers: ["186", "206", "226", "246"], correct: 1, hint: "Just over 200" },
        { question: "What is the speed of light?", answers: ["299,792 km/s", "199,792 km/s", "399,792 km/s", "499,792 km/s"], correct: 0, hint: "About 300,000 km/s" },
        { question: "What is the largest organ in the human body?", answers: ["Heart", "Liver", "Skin", "Brain"], correct: 2, hint: "Covers your entire body" },
        { question: "What is DNA short for?", answers: ["Deoxyribonucleic Acid", "Diribonucleic Acid", "Dexyribose Acid", "Deoxyribose Acid"], correct: 0, hint: "Genetic material" },
        { question: "What is the chemical symbol for sodium?", answers: ["So", "Na", "S", "N"], correct: 1, hint: "From Latin natrium" },
        { question: "How many planets are in our solar system?", answers: ["7", "8", "9", "10"], correct: 1, hint: "Pluto is not included" },
        { question: "What is the powerhouse of the cell?", answers: ["Nucleus", "Ribosome", "Mitochondria", "Chloroplast"], correct: 2, hint: "Produces ATP" },
        { question: "What is the hardest natural substance on Earth?", answers: ["Gold", "Iron", "Diamond", "Platinum"], correct: 2, hint: "Used in jewelry" },
        { question: "What type of animal is a Komodo dragon?", answers: ["Snake", "Lizard", "Dinosaur", "Crocodile"], correct: 1, hint: "Largest living lizard" },
        { question: "What is the study of earthquakes called?", answers: ["Geology", "Seismology", "Meteorology", "Volcanology"], correct: 1, hint: "Seismic activity" },
        { question: "How many chambers does the human heart have?", answers: ["2", "3", "4", "5"], correct: 2, hint: "Two atria and two ventricles" },
        { question: "What is the smallest unit of life?", answers: ["Atom", "Molecule", "Cell", "Organ"], correct: 2, hint: "Building block of organisms" },
        { question: "What is the process by which plants make food?", answers: ["Respiration", "Photosynthesis", "Fermentation", "Digestion"], correct: 1, hint: "Uses sunlight" },
        { question: "What is the most abundant gas in Earth's atmosphere?", answers: ["Oxygen", "Carbon Dioxide", "Nitrogen", "Hydrogen"], correct: 2, hint: "About 78%" },
        { question: "What is the pH of pure water?", answers: ["5", "6", "7", "8"], correct: 2, hint: "Neutral" },
        { question: "What is the largest planet in our solar system?", answers: ["Saturn", "Jupiter", "Neptune", "Uranus"], correct: 1, hint: "Gas giant with Great Red Spot" },
        { question: "What is the process of water turning into vapor called?", answers: ["Condensation", "Precipitation", "Evaporation", "Sublimation"], correct: 2, hint: "Water cycle step" },
        { question: "How many teeth does an adult human have?", answers: ["28", "30", "32", "34"], correct: 2, hint: "Including wisdom teeth" }
    ],
    history: [
        { question: "In which year did World War II end?", answers: ["1943", "1944", "1945", "1946"], correct: 2, hint: "Mid-1940s" },
        { question: "Who was the first President of the United States?", answers: ["Thomas Jefferson", "George Washington", "John Adams", "Benjamin Franklin"], correct: 1, hint: "Capital named after him" },
        { question: "Which ancient wonder is still standing?", answers: ["Hanging Gardens", "Colossus of Rhodes", "Great Pyramid of Giza", "Lighthouse of Alexandria"], correct: 2, hint: "In Egypt" },
        { question: "Who discovered America in 1492?", answers: ["Amerigo Vespucci", "Christopher Columbus", "Marco Polo", "Ferdinand Magellan"], correct: 1, hint: "Italian explorer" },
        { question: "In which year did the Titanic sink?", answers: ["1910", "1911", "1912", "1913"], correct: 2, hint: "Early 20th century" },
        { question: "Who was the first man on the moon?", answers: ["Buzz Aldrin", "Neil Armstrong", "Yuri Gagarin", "John Glenn"], correct: 1, hint: "Armstrong" },
        { question: "Which empire built Machu Picchu?", answers: ["Aztec", "Maya", "Inca", "Olmec"], correct: 2, hint: "In Peru" },
        { question: "What year did the Berlin Wall fall?", answers: ["1987", "1988", "1989", "1990"], correct: 2, hint: "Late 1980s" },
        { question: "Who painted the ceiling of the Sistine Chapel?", answers: ["Leonardo da Vinci", "Raphael", "Michelangelo", "Donatello"], correct: 2, hint: "Teenage Mutant Ninja Turtle" },
        { question: "Which country gifted the Statue of Liberty to the USA?", answers: ["England", "Spain", "France", "Italy"], correct: 2, hint: "European country" },
        { question: "Who was the first emperor of Rome?", answers: ["Julius Caesar", "Augustus", "Nero", "Caligula"], correct: 1, hint: "Adopted son of Caesar" },
        { question: "In which year did India gain independence?", answers: ["1945", "1946", "1947", "1948"], correct: 2, hint: "After WWII" },
        { question: "Who wrote 'The Communist Manifesto'?", answers: ["Vladimir Lenin", "Joseph Stalin", "Karl Marx", "Friedrich Engels"], correct: 2, hint: "German philosopher" },
        { question: "What was the name of the ship Darwin sailed on?", answers: ["HMS Victory", "HMS Beagle", "HMS Endeavour", "HMS Discovery"], correct: 1, hint: "Named after a dog" },
        { question: "Who was the first female Prime Minister of the UK?", answers: ["Theresa May", "Margaret Thatcher", "Queen Victoria", "Queen Elizabeth II"], correct: 1, hint: "The Iron Lady" },
        { question: "Which war was fought between the North and South in America?", answers: ["Revolutionary War", "War of 1812", "Civil War", "Mexican-American War"], correct: 2, hint: "1861-1865" },
        { question: "Who invented the telephone?", answers: ["Thomas Edison", "Nikola Tesla", "Alexander Graham Bell", "Guglielmo Marconi"], correct: 2, hint: "Scottish inventor" },
        { question: "What year did the French Revolution begin?", answers: ["1789", "1799", "1809", "1819"], correct: 0, hint: "Late 18th century" },
        { question: "Who was the Egyptian queen famous for her beauty?", answers: ["Nefertiti", "Cleopatra", "Hatshepsut", "Nefertari"], correct: 1, hint: "Romanced Julius Caesar" },
        { question: "Which city was the first to be attacked with an atomic bomb?", answers: ["Nagasaki", "Tokyo", "Hiroshima", "Kyoto"], correct: 2, hint: "August 6, 1945" }
    ],
    geography: [
        { question: "What is the capital of Australia?", answers: ["Sydney", "Melbourne", "Canberra", "Brisbane"], correct: 2, hint: "Not the biggest city" },
        { question: "Which river is the longest in the world?", answers: ["Amazon", "Nile", "Yangtze", "Mississippi"], correct: 1, hint: "In Africa" },
        { question: "How many countries are in Africa?", answers: ["52", "54", "56", "58"], correct: 1, hint: "More than 50" },
        { question: "What is the smallest US state by area?", answers: ["Delaware", "Connecticut", "Rhode Island", "New Jersey"], correct: 2, hint: "New England state" },
        { question: "Which country has the most islands?", answers: ["Philippines", "Indonesia", "Sweden", "Canada"], correct: 2, hint: "European country" },
        { question: "What is the capital of Canada?", answers: ["Toronto", "Vancouver", "Ottawa", "Montreal"], correct: 2, hint: "Not the largest city" },
        { question: "Which desert is the largest hot desert?", answers: ["Arabian", "Kalahari", "Sahara", "Great Victoria"], correct: 2, hint: "In Africa" },
        { question: "What is the highest waterfall in the world?", answers: ["Niagara Falls", "Victoria Falls", "Angel Falls", "Iguazu Falls"], correct: 2, hint: "In Venezuela" },
        { question: "Which country is both in Europe and Asia?", answers: ["Russia", "Turkey", "Egypt", "Kazakhstan"], correct: 0, hint: "Largest country" },
        { question: "What is the capital of Brazil?", answers: ["Rio de Janeiro", "São Paulo", "Brasília", "Salvador"], correct: 2, hint: "Planned city" },
        { question: "Which sea is the saltiest?", answers: ["Red Sea", "Mediterranean Sea", "Dead Sea", "Black Sea"], correct: 2, hint: "You float easily" },
        { question: "How many time zones does Russia have?", answers: ["7", "9", "11", "13"], correct: 2, hint: "Double digits" },
        { question: "What is the largest lake in Africa?", answers: ["Lake Victoria", "Lake Tanganyika", "Lake Malawi", "Lake Chad"], correct: 0, hint: "Named after a queen" },
        { question: "Which country has the longest coastline?", answers: ["Russia", "Australia", "Canada", "Indonesia"], correct: 2, hint: "North American country" },
        { question: "What is the capital of New Zealand?", answers: ["Auckland", "Wellington", "Christchurch", "Hamilton"], correct: 1, hint: "Named after a British duke" },
        { question: "Which mountain range separates Europe from Asia?", answers: ["Alps", "Himalayas", "Ural Mountains", "Caucasus"], correct: 2, hint: "In Russia" },
        { question: "What is the deepest point in the ocean?", answers: ["Java Trench", "Puerto Rico Trench", "Mariana Trench", "Philippine Trench"], correct: 2, hint: "In the Pacific" },
        { question: "How many Great Lakes are there in North America?", answers: ["3", "4", "5", "6"], correct: 2, hint: "HOMES" },
        { question: "Which is the flattest continent?", answers: ["Europe", "Australia", "South America", "Antarctica"], correct: 1, hint: "Down under" },
        { question: "What is the capital of Thailand?", answers: ["Bangkok", "Phuket", "Chiang Mai", "Pattaya"], correct: 0, hint: "The Hangover movie" }
    ],
    tech: [
        { question: "What does CPU stand for?", answers: ["Central Processing Unit", "Computer Personal Unit", "Central Process Utility", "Core Processing Unit"], correct: 0, hint: "Brain of computer" },
        { question: "Who is the founder of Microsoft?", answers: ["Steve Jobs", "Bill Gates", "Mark Zuckerberg", "Elon Musk"], correct: 1, hint: "Richest man for many years" },
        { question: "What does HTML stand for?", answers: ["Hyper Text Markup Language", "High Tech Modern Language", "Home Tool Markup Language", "Hyperlinks and Text Markup Language"], correct: 0, hint: "Web development" },
        { question: "What year was the first iPhone released?", answers: ["2005", "2006", "2007", "2008"], correct: 2, hint: "Mid-2000s" },
        { question: "What does USB stand for?", answers: ["Universal Serial Bus", "Universal System Bus", "Unified Serial Bus", "Universal Storage Bus"], correct: 0, hint: "For connecting devices" },
        { question: "Which company created the Android OS?", answers: ["Apple", "Microsoft", "Google", "Samsung"], correct: 2, hint: "Search engine company" },
        { question: "What is the maximum capacity of a standard DVD?", answers: ["4.7 GB", "8.5 GB", "16 GB", "32 GB"], correct: 0, hint: "Under 5 GB" },
        { question: "What does RAM stand for?", answers: ["Random Access Memory", "Read Access Memory", "Rapid Access Memory", "Remote Access Memory"], correct: 0, hint: "Temporary storage" },
        { question: "Who invented the World Wide Web?", answers: ["Bill Gates", "Steve Jobs", "Tim Berners-Lee", "Mark Zuckerberg"], correct: 2, hint: "British scientist" },
        { question: "What is the binary number system based on?", answers: ["0 and 1", "1 and 2", "0 and 2", "A and B"], correct: 0, hint: "Two digits" },
        { question: "Which programming language is known for web development?", answers: ["Python", "Java", "JavaScript", "C++"], correct: 2, hint: "Runs in browsers" },
        { question: "What does GPU stand for?", answers: ["Graphics Processing Unit", "General Processing Unit", "Gaming Performance Unit", "Graphics Performance Utility"], correct: 0, hint: "For graphics" },
        { question: "What is the name of Apple's voice assistant?", answers: ["Alexa", "Cortana", "Siri", "Google Assistant"], correct: 2, hint: "Apple's AI" },
        { question: "What does PDF stand for?", answers: ["Portable Document Format", "Personal Document Format", "Printed Document Format", "Public Document Format"], correct: 0, hint: "Document type" },
        { question: "Which company owns YouTube?", answers: ["Facebook", "Google", "Microsoft", "Amazon"], correct: 1, hint: "Search engine company" },
        { question: "What is the main circuit board in a computer called?", answers: ["Chipset", "Motherboard", "Hard Drive", "Graphics Card"], correct: 1, hint: "Mother of all boards" },
        { question: "What does Wi-Fi stand for?", answers: ["Wireless Fidelity", "Wireless Fiber", "Wide Fidelity", "Wire-Free Internet"], correct: 0, hint: "Wireless connection" },
        { question: "Which company developed Java programming language?", answers: ["Microsoft", "Apple", "Sun Microsystems", "IBM"], correct: 2, hint: "Later bought by Oracle" },
        { question: "What is the smallest unit of data in computing?", answers: ["Bit", "Byte", "Kilobyte", "Nibble"], correct: 0, hint: "Binary digit" },
        { question: "What does VPN stand for?", answers: ["Virtual Private Network", "Virtual Public Network", "Visual Private Network", "Virtual Protected Network"], correct: 0, hint: "Secure connection" }
    ]
};

// Game State
let currentQuiz = [];
let currentQuestion = 0;
let score = 0;
let correctAnswers = 0;
let wrongAnswers = 0;
let skippedAnswers = 0;
let timer = null;
let timeLeft = 30;
let hintsRemaining = 3;
let selectedCategory = 'general';
let selectedDifficulty = 'medium';
let numQuestions = 10;
let answerHistory = [];

// DOM Elements
const startScreen = document.getElementById('startScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');
const leaderboardScreen = document.getElementById('leaderboardScreen');
const reviewScreen = document.getElementById('reviewScreen');

const startBtn = document.getElementById('startBtn');
const leaderboardBtn = document.getElementById('leaderboardBtn');
const categorySelect = document.getElementById('category');
const difficultySelect = document.getElementById('difficulty');
const numQuestionsSelect = document.getElementById('numQuestions');

const questionElement = document.getElementById('question');
const answersElement = document.getElementById('answers');
const progressBar = document.getElementById('progressBar');
const questionNumber = document.getElementById('questionNumber');
const timerElement = document.getElementById('timer');
const scoreElement = document.getElementById('score');
const skipBtn = document.getElementById('skipBtn');
const hintBtn = document.getElementById('hintBtn');

const finalScore = document.getElementById('finalScore');
const totalQuestions = document.getElementById('totalQuestions');
const percentage = document.getElementById('percentage');
const performanceMessage = document.getElementById('performanceMessage');
const correctAnswersElement = document.getElementById('correctAnswers');
const wrongAnswersElement = document.getElementById('wrongAnswers');
const skippedAnswersElement = document.getElementById('skippedAnswers');
const trophyIcon = document.getElementById('trophyIcon');
const playerNameInput = document.getElementById('playerName');
const saveScoreBtn = document.getElementById('saveScoreBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const viewLeaderboardBtn = document.getElementById('viewLeaderboardBtn');
const reviewAnswersBtn = document.getElementById('reviewAnswersBtn');

const leaderboardList = document.getElementById('leaderboardList');
const backFromLeaderboardBtn = document.getElementById('backFromLeaderboardBtn');

const reviewContent = document.getElementById('reviewContent');
const backFromReviewBtn = document.getElementById('backFromReviewBtn');

// Event Listeners
startBtn.addEventListener('click', startQuiz);
leaderboardBtn.addEventListener('click', showLeaderboard);
skipBtn.addEventListener('click', skipQuestion);
hintBtn.addEventListener('click', useHint);
saveScoreBtn.addEventListener('click', saveScore);
playAgainBtn.addEventListener('click', resetQuiz);
viewLeaderboardBtn.addEventListener('click', showLeaderboard);
reviewAnswersBtn.addEventListener('click', showReview);
backFromLeaderboardBtn.addEventListener('click', () => showScreen(startScreen));
backFromReviewBtn.addEventListener('click', () => showScreen(resultsScreen));

// Functions
function showScreen(screen) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    screen.classList.add('active');
}

function startQuiz() {
    selectedCategory = categorySelect.value;
    selectedDifficulty = difficultySelect.value;
    numQuestions = parseInt(numQuestionsSelect.value);
    
    currentQuiz = getRandomQuestions(quizData[selectedCategory], numQuestions);
    currentQuestion = 0;
    score = 0;
    correctAnswers = 0;
    wrongAnswers = 0;
    skippedAnswers = 0;
    hintsRemaining = 3;
    answerHistory = [];
    
    showScreen(quizScreen);
    loadQuestion();
    startTimer();
}

function getRandomQuestions(questions, num) {
    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, Math.min(num, shuffled.length));
}

function loadQuestion() {
    if (currentQuestion >= currentQuiz.length) {
        endQuiz();
        return;
    }
    
    const question = currentQuiz[currentQuestion];
    questionElement.textContent = question.question;
    
    answersElement.innerHTML = '';
    question.answers.forEach((answer, index) => {
        const answerDiv = document.createElement('div');
        answerDiv.className = 'answer';
        answerDiv.textContent = answer;
        answerDiv.addEventListener('click', () => selectAnswer(index));
        answersElement.appendChild(answerDiv);
    });
    
    updateProgress();
    updateInfo();
    timeLeft = getTimeLimit();
    updateTimer();
}

function getTimeLimit() {
    const limits = { easy: 45, medium: 30, hard: 20 };
    return limits[selectedDifficulty] || 30;
}

function startTimer() {
    clearInterval(timer);
    timer = setInterval(() => {
        timeLeft--;
        updateTimer();
        
        if (timeLeft <= 10) {
            timerElement.classList.add('warning');
        }
        
        if (timeLeft <= 0) {
            timeUp();
        }
    }, 1000);
}

function updateTimer() {
    timerElement.textContent = `⏱️ ${timeLeft}s`;
}

function timeUp() {
    clearInterval(timer);
    skipQuestion();
}

function selectAnswer(selectedIndex) {
    clearInterval(timer);
    
    const answers = document.querySelectorAll('.answer');
    answers.forEach(answer => answer.classList.add('disabled'));
    
    const question = currentQuiz[currentQuestion];
    const isCorrect = selectedIndex === question.correct;
    
    answerHistory.push({
        question: question.question,
        answers: question.answers,
        selectedIndex: selectedIndex,
        correctIndex: question.correct,
        isCorrect: isCorrect,
        skipped: false
    });
    
    if (isCorrect) {
        answers[selectedIndex].classList.add('correct');
        correctAnswers++;
        const points = getPoints();
        score += points;
        scoreElement.textContent = `Score: ${score}`;
    } else {
        answers[selectedIndex].classList.add('wrong');
        answers[question.correct].classList.add('correct');
        wrongAnswers++;
    }
    
    setTimeout(() => {
        currentQuestion++;
        loadQuestion();
        startTimer();
    }, 2000);
}

function getPoints() {
    const basePoints = { easy: 10, medium: 20, hard: 30 };
    const timeBonus = Math.floor(timeLeft / 2);
    return (basePoints[selectedDifficulty] || 20) + timeBonus;
}

function skipQuestion() {
    clearInterval(timer);
    
    const question = currentQuiz[currentQuestion];
    answerHistory.push({
        question: question.question,
        answers: question.answers,
        selectedIndex: -1,
        correctIndex: question.correct,
        isCorrect: false,
        skipped: true
    });
    
    skippedAnswers++;
    currentQuestion++;
    loadQuestion();
    startTimer();
}

function useHint() {
    if (hintsRemaining <= 0) return;
    
    hintsRemaining--;
    hintBtn.textContent = `💡 Use Hint (${hintsRemaining})`;
    
    const question = currentQuiz[currentQuestion];
    const answers = document.querySelectorAll('.answer');
    
    const incorrectIndices = [];
    answers.forEach((answer, index) => {
        if (index !== question.correct) {
            incorrectIndices.push(index);
        }
    });
    
    const toRemove = incorrectIndices.sort(() => Math.random() - 0.5).slice(0, 2);
    toRemove.forEach(index => {
        answers[index].style.opacity = '0.3';
        answers[index].style.pointerEvents = 'none';
    });
    
    if (hintsRemaining === 0) {
        hintBtn.disabled = true;
        hintBtn.style.opacity = '0.5';
    }
}

function updateProgress() {
    const progress = ((currentQuestion + 1) / currentQuiz.length) * 100;
    progressBar.style.width = `${progress}%`;
}

function updateInfo() {
    questionNumber.textContent = `Question ${currentQuestion + 1} of ${currentQuiz.length}`;
    timerElement.classList.remove('warning');
}

function endQuiz() {
    clearInterval(timer);
    showScreen(resultsScreen);
    
    finalScore.textContent = correctAnswers;
    totalQuestions.textContent = currentQuiz.length;
    
    const percentageValue = Math.round((correctAnswers / currentQuiz.length) * 100);
    percentage.textContent = `${percentageValue}%`;
    
    correctAnswersElement.textContent = correctAnswers;
    wrongAnswersElement.textContent = wrongAnswers;
    skippedAnswersElement.textContent = skippedAnswers;
    
    if (percentageValue >= 90) {
        performanceMessage.textContent = "Outstanding! You're a genius! 🌟";
        trophyIcon.textContent = "🏆";
        percentage.style.color = "#51cf66";
    } else if (percentageValue >= 70) {
        performanceMessage.textContent = "Great job! Well done! 🎉";
        trophyIcon.textContent = "🥇";
        percentage.style.color = "#51cf66";
    } else if (percentageValue >= 50) {
        performanceMessage.textContent = "Good effort! Keep practicing! 👍";
        trophyIcon.textContent = "🥈";
        percentage.style.color = "#ffc107";
    } else {
        performanceMessage.textContent = "Don't give up! Try again! 💪";
        trophyIcon.textContent = "🥉";
        percentage.style.color = "#ff6b6b";
    }
}

function saveScore() {
    const name = playerNameInput.value.trim();
    if (!name) {
        alert('Please enter your name!');
        return;
    }
    
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    
    leaderboard.push({
        name: name,
        score: score,
        correct: correctAnswers,
        total: currentQuiz.length,
        category: selectedCategory,
        difficulty: selectedDifficulty,
        date: new Date().toISOString()
    });
    
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem('leaderboard', JSON.stringify(leaderboard.slice(0, 50)));
    
    saveScoreBtn.textContent = '✓ Saved!';
    saveScoreBtn.disabled = true;
    setTimeout(() => {
        saveScoreBtn.textContent = 'Save Score';
        saveScoreBtn.disabled = false;
    }, 2000);
}

function showLeaderboard() {
    showScreen(leaderboardScreen);
    displayLeaderboard('all');
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            displayLeaderboard(btn.dataset.filter);
        });
    });
}

function displayLeaderboard(filter) {
    const leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
    let filtered = leaderboard;
    
    if (filter === 'today') {
        const today = new Date().toDateString();
        filtered = leaderboard.filter(entry => new Date(entry.date).toDateString() === today);
    } else if (filter === 'week') {
        const weekAgo = new Date();
        weekAgo.setDate(weekAgo.getDate() - 7);
        filtered = leaderboard.filter(entry => new Date(entry.date) >= weekAgo);
    }
    
    if (filtered.length === 0) {
        leaderboardList.innerHTML = '<div class="empty-leaderboard">No scores yet. Be the first to play!</div>';
        return;
    }
    
    leaderboardList.innerHTML = '';
    filtered.slice(0, 10).forEach((entry, index) => {
        const item = document.createElement('div');
        item.className = `leaderboard-item ${index < 3 ? 'top3' : ''}`;
        
        const rank = index === 0 ? '🥇' : index === 1 ? '🥈' : index === 2 ? '🥉' : `${index + 1}.`;
        const date = new Date(entry.date).toLocaleDateString();
        
        item.innerHTML = `
            <span class="leaderboard-rank">${rank}</span>
            <span class="leaderboard-name">${entry.name}</span>
            <span class="leaderboard-score">${entry.score} pts</span>
            <span class="leaderboard-date">${date}</span>
        `;
        
        leaderboardList.appendChild(item);
    });
}

function showReview() {
    showScreen(reviewScreen);
    
    reviewContent.innerHTML = '';
    answerHistory.forEach((item, index) => {
        const reviewItem = document.createElement('div');
        reviewItem.className = 'review-item';
        
        let yourAnswerText = '';
        if (item.skipped) {
            yourAnswerText = '<div class="review-answer your-answer">⏭️ You skipped this question</div>';
        } else {
            const yourAnswerClass = item.isCorrect ? 'correct-answer' : 'wrong';
            yourAnswerText = `<div class="review-answer your-answer ${yourAnswerClass}">Your answer: ${item.answers[item.selectedIndex]}</div>`;
        }
        
        const correctAnswerText = !item.isCorrect ? 
            `<div class="review-answer correct-answer">✓ Correct answer: ${item.answers[item.correctIndex]}</div>` : '';
        
        reviewItem.innerHTML = `
            <div class="review-question">Q${index + 1}: ${item.question}</div>
            ${yourAnswerText}
            ${correctAnswerText}
        `;
        
        reviewContent.appendChild(reviewItem);
    });
}

function resetQuiz() {
    showScreen(startScreen);
    playerNameInput.value = '';
}

// Initialize
showScreen(startScreen);
