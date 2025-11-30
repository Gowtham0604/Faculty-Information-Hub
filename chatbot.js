document.addEventListener('DOMContentLoaded', () => {
    // Load faculty data script dynamically if not present
    if (typeof facultyData === 'undefined') {
        const script = document.createElement('script');
        script.src = 'facultyData.js';
        document.head.appendChild(script);
    }

    // Create Chat Widget HTML
    const chatWidget = document.createElement('div');
    chatWidget.innerHTML = `
        <div class="chat-widget-btn" id="chatBtn">
            <svg viewBox="0 0 24 24">
                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
            </svg>
        </div>
        <div class="chat-window" id="chatWindow">
            <div class="chat-header">
                <h3>Fabby - AI Assistant</h3>
                <span class="chat-close" id="chatClose">&times;</span>
            </div>
            <div class="chat-messages" id="chatMessages">
                <div class="message bot">Hi! I'm Fabby. I can help you with faculty info, counts, and uploading records.</div>
            </div>
            <div class="chat-input-area">
                <input type="text" id="chatInput" placeholder="Ask Fabby...">
                <button class="chat-send-btn" id="chatSend">
                    <svg viewBox="0 0 24 24">
                        <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                    </svg>
                </button>
            </div>
        </div>
    `;
    document.body.appendChild(chatWidget);

    // Elements
    const btn = document.getElementById('chatBtn');
    const window = document.getElementById('chatWindow');
    const close = document.getElementById('chatClose');
    const input = document.getElementById('chatInput');
    const send = document.getElementById('chatSend');
    const messages = document.getElementById('chatMessages');

    // Toggle Window
    function toggleChat() {
        window.classList.toggle('active');
        if (window.classList.contains('active')) {
            input.focus();
        }
    }

    btn.addEventListener('click', toggleChat);
    close.addEventListener('click', toggleChat);

    // Send Message
    function sendMessage() {
        const text = input.value.trim();
        if (!text) return;

        // Add User Message
        addMessage(text, 'user');
        input.value = '';

        // Simulate AI Response
        showTypingIndicator();
        setTimeout(() => {
            removeTypingIndicator();
            const response = getFabbyResponse(text);
            addMessage(response, 'bot');
        }, 800);
    }

    send.addEventListener('click', sendMessage);
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });

    function addMessage(text, type) {
        const div = document.createElement('div');
        div.className = `message ${type}`;
        div.innerHTML = text; // Allow HTML for links/formatting
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function showTypingIndicator() {
        const div = document.createElement('div');
        div.className = 'message bot typing';
        div.id = 'typingIndicator';
        div.textContent = 'Fabby is typing...';
        messages.appendChild(div);
        messages.scrollTop = messages.scrollHeight;
    }

    function removeTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        if (indicator) indicator.remove();
    }

    function getFabbyResponse(input) {
        const lowerInput = input.toLowerCase();

        // Ensure data is loaded
        if (typeof facultyData === 'undefined') {
            return "I'm still loading my database. Please try again in a moment.";
        }

        // 1. Faculty Counts
        if (lowerInput.includes('how many faculty') || lowerInput.includes('total faculty') || lowerInput.includes('count')) {
            return `There are currently <strong>${facultyData.length}</strong> faculty members in the department.`;
        }

        // 2. HOD Information
        if (lowerInput.includes('who is the hod') || lowerInput.includes('head of department') || lowerInput.includes('hod')) {
            const hod = facultyData.find(f => f.designation.toLowerCase().includes('hod'));
            return hod ? `The HOD is <strong>${hod.name}</strong>.` : "I couldn't find the HOD information.";
        }

        // 3. Specific Faculty Search (Who is X?)
        if (lowerInput.includes('who is') || lowerInput.includes('profile of') || lowerInput.includes('show me')) {
            const nameQuery = lowerInput.replace('who is', '').replace('profile of', '').replace('show me', '').trim();
            const faculty = facultyData.find(f => f.name.toLowerCase().includes(nameQuery));
            if (faculty) {
                return `<strong>${faculty.name}</strong> is a ${faculty.designation}. <br><a href="${faculty.profileLink}" style="color: #0da1d6; text-decoration: underline; font-weight: bold;">View Profile</a>`;
            }
        }

        // 4. Awards/Publications (General or Specific)
        if (lowerInput.includes('awards')) {
            const totalAwards = facultyData.reduce((sum, f) => sum + (f.awards || 0), 0);
            return `The faculty have received a total of <strong>${totalAwards}</strong> awards.`;
        }

        if (lowerInput.includes('publications')) {
            const totalPubs = facultyData.reduce((sum, f) => sum + (f.publications || 0), 0);
            return `The faculty have published a total of <strong>${totalPubs}</strong> papers.`;
        }

        // 5. Upload Records Intent
        if (lowerInput.includes('upload') || lowerInput.includes('record') || lowerInput.includes('submit')) {
            return `To upload records, please <a href="#" onclick="alert('Upload Interface would open here'); return false;" style="color: #0da1d6; text-decoration: underline; font-weight: bold;">click here</a> to open the upload portal.`;
        }

        // 6. Greetings
        if (lowerInput.match(/^(hi|hello|hey|greetings)/)) {
            return "Hello! I'm Fabby. Ask me about faculty, awards, or how to upload records.";
        }

        // 7. General Help
        if (lowerInput.includes('help') || lowerInput.includes('can you do')) {
            return "I can help you with:<br>• Faculty counts & details<br>• HOD information<br>• Total awards & publications<br>• Uploading records";
        }

        // Default Fallback
        return "I'm not sure about that. Try asking 'Who is the HOD?' or 'How to upload records?'.";
    }
});
