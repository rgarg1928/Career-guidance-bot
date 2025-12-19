document.addEventListener('DOMContentLoaded', function() {
    const chatBox = document.getElementById('chat-box');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const micBtn = document.getElementById('mic-btn');
    const restartBtn = document.getElementById('restart-btn');
    const typingIndicator = document.getElementById('typing-indicator');
    
    // Speech recognition setup
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;
        
        recognition.onresult = function(event) {
            const transcript = event.results[0][0].transcript;
            userInput.value = transcript;
            micBtn.classList.remove('listening');
            processUserInput();
        };
        
        recognition.onerror = function(event) {
            console.error('Speech recognition error', event.error);
            micBtn.classList.remove('listening');
            displayBotMessage("Sorry, I couldn't understand your voice. Please try typing instead.");
        };
    } else {
        micBtn.style.display = 'none';
    }
    
    // Conversation state
    let conversationState = {
        step: 0,
        answers: {},
        options: []
    };
    
    // Questions sequence with optional quick reply options
    const questions = [
    {
        text: "Hello! I'm your Career Guidance Bot. I'll ask you a series of fixed questions to recommend suitable careers. What's your name?",
        options: []
    },
        {
            text: "Nice to meet you, {name}! What are your main interests or hobbies?",
            options: ["Technology", "Art & Design", "Science", "Sports", "Business", "Helping people"]
        },
        {
            text: "Great! What subjects or activities do you excel at or enjoy the most?",
            options: ["Math", "Writing", "Problem Solving", "Creative Arts", "Communication", "Organization"]
        },
        {
            text: "Do you prefer working with people, data, things, or ideas?",
            options: ["People", "Data", "Things", "Ideas"]
        },
        {
            text: "What kind of work environment do you prefer?",
            options: ["Office", "Outdoors", "Remote", "Lab", "Flexible"]
        },
        {
            text: "Are you more creative or analytical in your approach to problems?",
            options: ["Creative", "Analytical", "Both"]
        }
    ];
    
    // Career database with details
    const careerDatabase = {
        "Software Engineer": {
            description: "Develop software applications and systems",
            skills: "Programming, Problem-solving, Math",
            demand: "High"
        },
        "Graphic Designer": {
            description: "Create visual concepts to communicate ideas",
            skills: "Creativity, Art, Communication",
            demand: "Moderate"
        },
        "Data Scientist": {
            description: "Analyze and interpret complex data",
            skills: "Statistics, Programming, Math",
            demand: "Very High"
        },
        "Teacher": {
            description: "Educate students in various subjects",
            skills: "Communication, Patience, Subject knowledge",
            demand: "High"
        },
        "Financial Analyst": {
            description: "Assess financial data and trends",
            skills: "Math, Analysis, Attention to detail",
            demand: "High"
        },
        "Environmental Scientist": {
            description: "Study environmental problems and solutions",
            skills: "Science, Research, Critical thinking",
            demand: "Growing"
        },
        "UI/UX Designer": {
            description: "Design user interfaces and experiences",
            skills: "Creativity, Psychology, Technology",
            demand: "Very High"
        },
        "Doctor": {
            description: "Diagnose and treat medical conditions",
            skills: "Science, Communication, Empathy",
            demand: "Very High"
        },
        "Marketing Specialist": {
            description: "Promote products and services",
            skills: "Creativity, Communication, Analysis",
            demand: "High"
        },
        "Project Manager": {
            description: "Plan and oversee projects",
            skills: "Organization, Leadership, Communication",
            demand: "High"
        }
    };
    
    // Initialize the chat
    function initChat() {
        chatBox.innerHTML = '';
        conversationState = {
            step: 0,
            answers: {},
            options: []
        };
        updateProgressBar();
        askQuestion();
    }
    
    // Display bot message with typing indicator
    function displayBotMessage(message, delay = 1000) {
        typingIndicator.style.display = 'flex';
        
        setTimeout(() => {
            typingIndicator.style.display = 'none';
            
            const messageElement = document.createElement('div');
            messageElement.classList.add('message', 'bot-message');
            
            // Check if message contains HTML or is plain text
            if (/<[a-z][\s\S]*>/i.test(message)) {
                messageElement.innerHTML = message;
            } else {
                messageElement.textContent = message;
            }
            
            chatBox.appendChild(messageElement);
            chatBox.scrollTop = chatBox.scrollHeight;
        }, delay);
    }
    
    // Display user message
    function displayUserMessage(message) {
        const messageElement = document.createElement('div');
        messageElement.classList.add('message', 'user-message');
        messageElement.textContent = message;
        chatBox.appendChild(messageElement);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
    
    // Show quick reply options
    function showOptions(options) {
        if (!options || options.length === 0) return;
        
        const optionsContainer = document.createElement('div');
        optionsContainer.classList.add('options-container');
        
        options.forEach(option => {
            const optionBtn = document.createElement('button');
            optionBtn.classList.add('option-btn');
            optionBtn.textContent = option;
            optionBtn.addEventListener('click', () => {
                userInput.value = option;
                processUserInput();
            });
            optionsContainer.appendChild(optionBtn);
        });
        
        chatBox.appendChild(optionsContainer);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
    
    // Process user input
    function processUserInput() {
        const input = userInput.value.trim();
        if (input === '') return;
        
        displayUserMessage(input);
        userInput.value = '';
        
        // Store the answer
        if (conversationState.step === 0) {
            conversationState.answers.name = input;
        } else if (conversationState.step === 1) {
            conversationState.answers.interests = input.toLowerCase();
        } else if (conversationState.step === 2) {
            conversationState.answers.skills = input.toLowerCase();
        } else if (conversationState.step === 3) {
            conversationState.answers.preference = input.toLowerCase();
        } else if (conversationState.step === 4) {
            conversationState.answers.environment = input.toLowerCase();
        } else if (conversationState.step === 5) {
            conversationState.answers.approach = input.toLowerCase();
            provideCareerRecommendation();
            return;
        }
        
        conversationState.step++;
        updateProgressBar();
        askQuestion();
    }
    
    // Ask the next question
    function askQuestion() {
        const currentQuestion = questions[conversationState.step];
        let questionText = currentQuestion.text;
        
        // Replace placeholders with previous answers
        if (conversationState.step === 1 && conversationState.answers.name) {
            questionText = questionText.replace('{name}', conversationState.answers.name);
        }
        
        setTimeout(() => {
            displayBotMessage(questionText);
            
            // Show quick reply options if available
            if (currentQuestion.options && currentQuestion.options.length > 0) {
                setTimeout(() => {
                    showOptions(currentQuestion.options);
                }, 500);
            }
        }, 800);
    }
    
    // Provide career recommendation based on answers
    function provideCareerRecommendation() {
        const { interests, skills, preference, environment, approach } = conversationState.answers;
        
        // Score careers based on user answers
        const careerScores = {};
        
        Object.keys(careerDatabase).forEach(career => {
            let score = 0;
            const careerData = careerDatabase[career].skills.toLowerCase();
            
            // Score based on interests
            if (interests) {
                if ((interests.includes('tech') || interests.includes('computer')) && 
                    (career.includes('Engineer') || career.includes('Developer'))) {
                    score += 3;
                }
                if (interests.includes('art') && career.includes('Design')) {
                    score += 3;
                }
                if (interests.includes('science') && career.includes('Scientist')) {
                    score += 3;
                }
                if (interests.includes('help') && (career.includes('Teacher') || career.includes('Doctor'))) {
                    score += 3;
                }
            }
            
            // Score based on skills
            if (skills) {
                if (skills.includes('math') && careerData.includes('math')) {
                    score += 2;
                }
                if (skills.includes('writing') && careerData.includes('communication')) {
                    score += 2;
                }
                if (skills.includes('creative') && careerData.includes('creativity')) {
                    score += 2;
                }
            }
            
            // Score based on preferences
            if (preference) {
                if (preference.includes('people') && careerData.includes('communication')) {
                    score += 1;
                }
                if (preference.includes('data') && careerData.includes('analysis')) {
                    score += 1;
                }
            }
            
            careerScores[career] = score;
        });
        
        // Sort careers by score
        const sortedCareers = Object.keys(careerScores).sort((a, b) => careerScores[b] - careerScores[a]);
        
        // Get top 3 careers
        const topCareers = sortedCareers.slice(0, 3);
        
        // Display recommendations
        setTimeout(() => {
            displayBotMessage(`Based on your answers, <strong>${conversationState.answers.name}</strong>, here are some career options that might be a good fit for you:`);
            
            const recommendationElement = document.createElement('div');
            recommendationElement.classList.add('recommendation');
            
            let recommendationsHTML = '<div class="career-cards">';
            
            topCareers.forEach(career => {
                const careerInfo = careerDatabase[career];
                recommendationsHTML += `
                    <div class="career-card" onclick="showCareerDetails('${career}')">
                        <h3>${career}</h3>
                        <p>${careerInfo.description}</p>
                        <div class="demand-tag" style="background-color: ${getDemandColor(careerInfo.demand)}">
                            ${careerInfo.demand} Demand
                        </div>
                    </div>
                `;
            });
            
            recommendationsHTML += '</div>';
            recommendationElement.innerHTML = recommendationsHTML;
            
            chatBox.appendChild(recommendationElement);
            chatBox.scrollTop = chatBox.scrollHeight;
            
            // Show restart option
            setTimeout(() => {
                displayBotMessage("Would you like to explore more about any of these careers or start over?");
                showOptions(["Tell me more about " + topCareers[0], "Start over"]);
            }, 1500);
        }, 1000);
    }
    
    // Show detailed career information
    window.showCareerDetails = function(careerName) {
        const careerInfo = careerDatabase[careerName];
        
        const detailsHTML = `
            <div class="career-card expanded">
                <h3>${careerName}</h3>
                <p><strong>Description:</strong> ${careerInfo.description}</p>
                <p><strong>Key Skills:</strong> ${careerInfo.skills}</p>
                <p><strong>Job Demand:</strong> ${careerInfo.demand}</p>
                <button class="option-btn" onclick="window.searchCareer('${careerName}')">
                    <i class="fas fa-search"></i> Search Jobs
                </button>
            </div>
        `;
        
        displayBotMessage(detailsHTML);
    };
    
    // Search career online
    window.searchCareer = function(careerName) {
        const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(careerName + " jobs")}`;
        displayBotMessage(`Opening job search for <strong>${careerName}</strong> in a new tab...`);
        setTimeout(() => {
            window.open(searchUrl, '_blank');
        }, 1000);
    };
    
    // Get color based on demand level
    function getDemandColor(demand) {
        switch(demand.toLowerCase()) {
            case 'very high': return '#4cc9f0';
            case 'high': return '#4895ef';
            case 'growing': return '#4361ee';
            case 'moderate': return '#3f37c9';
            default: return '#f72585';
        }
    }
    
    // Update progress bar
    function updateProgressBar() {
        const progress = (conversationState.step / questions.length) * 100;
        const progressBar = document.createElement('div');
        progressBar.classList.add('progress-container');
        progressBar.innerHTML = `<div class="progress-bar" style="width: ${progress}%"></div>`;
        chatBox.appendChild(progressBar);
        chatBox.scrollTop = chatBox.scrollHeight;
    }
    
    // Event listeners
    sendBtn.addEventListener('click', processUserInput);
    userInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            processUserInput();
        }
    });
    
    micBtn.addEventListener('click', function() {
        if (recognition) {
            micBtn.classList.add('listening');
            recognition.start();
        }
    });
    
    restartBtn.addEventListener('click', function() {
        this.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Restarting...';
        setTimeout(() => {
            initChat();
            this.innerHTML = '<i class="fas fa-sync-alt"></i> Restart';
        }, 800);
    });
    
    // Start the conversation
    setTimeout(() => {
        initChat();
    }, 1000);
});