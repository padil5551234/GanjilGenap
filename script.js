class PsikotestApp {
    constructor() {
        this.currentSlide = 0;
        this.currentQuestion = 0;
        this.questionsPerSlide = 100;
        this.totalSlides = 20;
        this.timePerSlide = 60; // 60 detik
        this.remainingTime = this.timePerSlide;
        this.timer = null;
        this.questions = [];
        this.answers = [];
        this.slideResults = [];
        this.startTime = null;

        this.initializeElements();
        this.bindEvents();
    }

    initializeElements() {
        this.instructionsSlide = document.getElementById('instructions');
        this.questionSlide = document.getElementById('question-slide');
        this.resultsSlide = document.getElementById('results');
        this.timerElement = document.getElementById('timer');
        this.slideInfoElement = document.getElementById('slide-info');
        this.questionsGrid = document.getElementById('questions-grid');
        this.startButton = document.getElementById('start-test');
        this.restartButton = document.getElementById('restart-test');
        this.finishButton = document.getElementById('finish-test-btn');
    }

    bindEvents() {
        this.startButton.addEventListener('click', () => this.startTest());
        this.restartButton.addEventListener('click', () => this.restartTest());
        this.finishButton.addEventListener('click', () => this.showFinishConfirmation());

        // Keyboard shortcuts untuk navigasi cepat
        document.addEventListener('keydown', (e) => {
            if (this.questionSlide.classList.contains('active')) {
                // Spacebar untuk auto-scroll
                if (e.code === 'Space') {
                    e.preventDefault();
                    this.autoScroll();
                }
            }
        });
    }

    startTest() {
        this.generateAllQuestions();
        this.showSlide('question');
        this.startTimer();
        this.renderQuestionsGrid();
    }

    generateAllQuestions() {
        this.questions = [];
        for (let slide = 0; slide < this.totalSlides; slide++) {
            const slideQuestions = [];
            for (let i = 0; i < this.questionsPerSlide; i++) {
                const num1 = Math.floor(Math.random() * 99) + 1;
                const num2 = Math.floor(Math.random() * 99) + 1;
                const sum = num1 + num2;
                const isEven = sum % 2 === 0;
                const correctAnswer = isEven ? 0 : 1;

                slideQuestions.push({
                    num1,
                    num2,
                    sum,
                    correctAnswer,
                    userAnswer: null,
                    timeSpent: 0,
                    questionNumber: i + 1
                });
            }
            this.questions.push(slideQuestions);
        }
    }

    renderQuestionsGrid() {
        this.questionsGrid.innerHTML = '';
        const currentSlideQuestions = this.questions[this.currentSlide];

        currentSlideQuestions.forEach((question, index) => {
            const questionDiv = document.createElement('div');
            questionDiv.className = 'question-item';
            questionDiv.dataset.questionIndex = index;

            questionDiv.innerHTML = `
                <div class="question-header">
                    <div class="question-number">${question.questionNumber}.</div>
                </div>
                <div class="equation">${question.num1} + ${question.num2} =</div>
                <div class="answer-buttons">
                    <button class="mini-btn" data-answer="0">0</button>
                    <button class="mini-btn" data-answer="1">1</button>
                </div>
            `;

            // Event listeners untuk tombol jawaban
            const answerButtons = questionDiv.querySelectorAll('.mini-btn');
            answerButtons.forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const answer = parseInt(e.target.dataset.answer);
                    this.submitAnswer(index, answer);
                });
            });

            this.questionsGrid.appendChild(questionDiv);
        });

        this.updateSlideInfo();
    }

    submitAnswer(questionIndex, answer) {
        const question = this.questions[this.currentSlide][questionIndex];
        
        if (question.userAnswer !== null) return; // Sudah dijawab

        question.userAnswer = answer;
        question.timeSpent = this.timePerSlide - this.remainingTime;

        // Update visual
        const questionDiv = document.querySelector(`[data-question-index="${questionIndex}"]`);
        const correct = answer === question.correctAnswer;
        
        if (correct) {
            questionDiv.classList.add('answered-correct');
        } else {
            questionDiv.classList.add('answered-wrong');
        }

        // Disable buttons
        const buttons = questionDiv.querySelectorAll('.mini-btn');
        buttons.forEach(btn => btn.disabled = true);

        // Check if all questions answered
        this.checkSlideCompletion();
    }

    checkSlideCompletion() {
        const currentSlideQuestions = this.questions[this.currentSlide];
        const answeredCount = currentSlideQuestions.filter(q => q.userAnswer !== null).length;
        
        // Auto advance jika semua soal sudah dijawab
        if (answeredCount === this.questionsPerSlide) {
            setTimeout(() => {
                this.showSlideCompletionOption();
            }, 1000);
        }
    }

    showSlideCompletionOption() {
        const finishDialog = document.createElement('div');
        finishDialog.id = 'finish-dialog';
        finishDialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        finishDialog.innerHTML = `
            <div style="
                background: white;
                padding: 30px;
                border-radius: 15px;
                text-align: center;
                max-width: 400px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            ">
                <h3 style="color: #495057; margin-bottom: 20px;">Slide ${this.currentSlide + 1} Selesai!</h3>
                <p style="color: #6c757d; margin-bottom: 25px;">
                    Anda telah menyelesaikan slide ini. Apakah Anda ingin:
                </p>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="continue-test" style="
                        background: #4facfe;
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 600;
                    ">Lanjutkan Tes</button>
                    <button id="finish-now" style="
                        background: #28a745;
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 600;
                    ">Selesai Sekarang</button>
                </div>
            </div>
        `;

        document.body.appendChild(finishDialog);

        // Event listeners
        document.getElementById('continue-test').addEventListener('click', () => {
            document.body.removeChild(finishDialog);
            this.currentSlide++;
            if (this.currentSlide >= this.totalSlides) {
                this.finishTest();
            } else {
                this.resetTimer();
                this.renderQuestionsGrid();
            }
        });

        document.getElementById('finish-now').addEventListener('click', () => {
            document.body.removeChild(finishDialog);
            this.finishTest();
        });
    }

    showFinishConfirmation() {
        const finishDialog = document.createElement('div');
        finishDialog.id = 'finish-confirmation-dialog';
        finishDialog.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        const currentSlideQuestions = this.questions[this.currentSlide];
        const answeredCount = currentSlideQuestions.filter(q => q.userAnswer !== null).length;
        const totalCompleted = this.currentSlide * this.questionsPerSlide + answeredCount;

        finishDialog.innerHTML = `
            <div style="
                background: white;
                padding: 30px;
                border-radius: 15px;
                text-align: center;
                max-width: 450px;
                box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            ">
                <h3 style="color: #495057; margin-bottom: 20px;">Konfirmasi Selesai</h3>
                <p style="color: #6c757d; margin-bottom: 15px;">
                    Anda telah menyelesaikan <strong>${totalCompleted}</strong> soal dari total <strong>${this.totalSlides * this.questionsPerSlide}</strong> soal.
                </p>
                <p style="color: #6c757d; margin-bottom: 25px;">
                    Apakah Anda yakin ingin menyelesaikan tes sekarang dan melihat hasil?
                </p>
                <div style="display: flex; gap: 15px; justify-content: center;">
                    <button id="cancel-finish" style="
                        background: #6c757d;
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 600;
                    ">Batal</button>
                    <button id="confirm-finish" style="
                        background: #28a745;
                        color: white;
                        border: none;
                        padding: 12px 20px;
                        border-radius: 25px;
                        cursor: pointer;
                        font-weight: 600;
                    ">Ya, Selesai</button>
                </div>
            </div>
        `;

        document.body.appendChild(finishDialog);

        // Event listeners
        document.getElementById('cancel-finish').addEventListener('click', () => {
            document.body.removeChild(finishDialog);
        });

        document.getElementById('confirm-finish').addEventListener('click', () => {
            document.body.removeChild(finishDialog);
            this.finishTest();
        });
    }

    autoScroll() {
        const container = this.questionSlide;
        container.scrollTop += 200;
    }

    showSlide(slideName) {
        // Hide all slides
        document.querySelectorAll('.slide').forEach(slide => {
            slide.classList.remove('active');
        });

        // Show specific slide
        switch(slideName) {
            case 'instructions':
                this.instructionsSlide.classList.add('active');
                break;
            case 'question':
                this.questionSlide.classList.add('active');
                break;
            case 'results':
                this.resultsSlide.classList.add('active');
                this.showResults();
                break;
        }
    }

    updateSlideInfo() {
        this.slideInfoElement.textContent = `SLIDE ${this.currentSlide + 1}/${this.totalSlides}`;
    }

    finishSlide() {
        this.saveSlideResults();
        this.currentSlide++;

        if (this.currentSlide >= this.totalSlides) {
            // Tes selesai
            this.finishTest();
        } else {
            // Slide berikutnya
            this.resetTimer();
            this.renderQuestionsGrid();
        }
    }

    saveSlideResults() {
        const slideQuestions = this.questions[this.currentSlide];
        const correctAnswers = slideQuestions.filter(q => q.userAnswer === q.correctAnswer).length;
        const answeredQuestions = slideQuestions.filter(q => q.userAnswer !== null).length;
        const totalTime = slideQuestions.reduce((sum, q) => sum + q.timeSpent, 0);
        const averageTime = answeredQuestions > 0 ? totalTime / answeredQuestions : 0;

        this.slideResults.push({
            slideNumber: this.currentSlide + 1,
            correctAnswers,
            answeredQuestions,
            totalQuestions: this.questionsPerSlide,
            accuracy: answeredQuestions > 0 ? (correctAnswers / answeredQuestions) * 100 : 0,
            averageTime,
            totalTime
        });
    }

    startTimer() {
        this.remainingTime = this.timePerSlide;
        this.updateTimerDisplay();

        this.timer = setInterval(() => {
            this.remainingTime--;

            if (this.remainingTime <= 0) {
                this.timeUp();
            } else {
                this.updateTimerDisplay();
            }
        }, 1000);
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.remainingTime / 60);
        const seconds = this.remainingTime % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;

        this.timerElement.textContent = `WAKTU: ${timeString}`;

        // Warning ketika waktu tersisa 10 detik
        if (this.remainingTime <= 10) {
            this.timerElement.classList.add('warning');
        } else {
            this.timerElement.classList.remove('warning');
        }
    }

    timeUp() {
        clearInterval(this.timer);

        // Auto-submit jawaban kosong untuk sisa soal yang belum dijawab
        const currentSlideQuestions = this.questions[this.currentSlide];
        currentSlideQuestions.forEach((question, index) => {
            if (question.userAnswer === null) {
                question.userAnswer = null; // Jawaban kosong
                question.timeSpent = this.timePerSlide;
                
                // Update visual untuk soal yang tidak dijawab
                const questionDiv = document.querySelector(`[data-question-index="${index}"]`);
                if (questionDiv) {
                    questionDiv.style.opacity = '0.5';
                    questionDiv.style.background = '#666';
                }
            }
        });

        this.finishSlide();
    }

    resetTimer() {
        clearInterval(this.timer);
        this.remainingTime = this.timePerSlide;
        this.updateTimerDisplay();
        this.startTimer();
    }

    finishTest() {
        clearInterval(this.timer);
        // Save current slide results if there are any answered questions
        this.saveCurrentSlideResults();
        this.showSlide('results');
    }

    saveCurrentSlideResults() {
        const slideQuestions = this.questions[this.currentSlide];
        const answeredQuestions = slideQuestions.filter(q => q.userAnswer !== null).length;
        
        // Only save if there are answered questions
        if (answeredQuestions > 0) {
            const correctAnswers = slideQuestions.filter(q => q.userAnswer === q.correctAnswer).length;
            const totalTime = slideQuestions.reduce((sum, q) => sum + q.timeSpent, 0);
            const averageTime = answeredQuestions > 0 ? totalTime / answeredQuestions : 0;

            this.slideResults.push({
                slideNumber: this.currentSlide + 1,
                correctAnswers,
                answeredQuestions,
                totalQuestions: this.questionsPerSlide,
                accuracy: answeredQuestions > 0 ? (correctAnswers / answeredQuestions) * 100 : 0,
                averageTime,
                totalTime
            });
        }
    }

    showResults() {
        this.calculateFinalScore();
        this.analyzeStability();
        this.displaySlideResults();
        this.createStabilityChart();
    }

    calculateFinalScore() {
        const totalCorrect = this.slideResults.reduce((sum, slide) => sum + slide.correctAnswers, 0);
        const totalAnswered = this.slideResults.reduce((sum, slide) => sum + slide.answeredQuestions, 0);
        const totalPossibleQuestions = this.totalSlides * this.questionsPerSlide;
        const accuracy = totalAnswered > 0 ? (totalCorrect / totalAnswered) * 100 : 0;

        // Update the display to show actual completion
        document.getElementById('correct-answers').textContent = totalCorrect;
        document.getElementById('total-score').innerHTML = `Total Benar: <span id="correct-answers">${totalCorrect}</span> dari ${totalAnswered} soal yang dijawab (${totalPossibleQuestions} total soal)`;
        document.getElementById('accuracy-percentage').textContent = accuracy.toFixed(1) + '%';
        
        // Add completion percentage
        const completionPercentage = (totalAnswered / totalPossibleQuestions) * 100;
        const completionInfo = document.createElement('p');
        completionInfo.innerHTML = `<strong>Tingkat Penyelesaian:</strong> ${completionPercentage.toFixed(1)}% (${this.slideResults.length} dari ${this.totalSlides} slide)`;
        completionInfo.style.marginTop = '10px';
        completionInfo.style.fontSize = '1.1rem';
        completionInfo.style.color = '#495057';
        
        const scoreSection = document.getElementById('score-summary');
        scoreSection.appendChild(completionInfo);
    }

    analyzeStability() {
        const accuracies = this.slideResults.map(slide => slide.accuracy);
        const times = this.slideResults.map(slide => slide.averageTime);

        // Hitung variansi akurasi
        const accuracyMean = accuracies.reduce((sum, acc) => sum + acc, 0) / accuracies.length;
        const accuracyVariance = accuracies.reduce((sum, acc) => sum + Math.pow(acc - accuracyMean, 2), 0) / accuracies.length;
        const accuracyStdDev = Math.sqrt(accuracyVariance);

        // Hitung variansi waktu
        const timeMean = times.reduce((sum, time) => sum + time, 0) / times.length;
        const timeVariance = times.reduce((sum, time) => sum + Math.pow(time - timeMean, 2), 0) / times.length;
        const timeStdDev = Math.sqrt(timeVariance);

        // Analisis stabilitas dengan kriteria yang lebih ketat
        let stabilityDescription = '';
        let stabilityLevel = '';

        if (accuracyStdDev < 3 && timeStdDev < 1) {
            stabilityLevel = 'SANGAT STABIL';
            stabilityDescription = 'PERFORMA ANDA LUAR BIASA KONSISTEN! Akurasi dan waktu respons sangat stabil sepanjang tes. Ini menunjukkan konsentrasi dan kemampuan yang sangat baik.';
        } else if (accuracyStdDev < 8 && timeStdDev < 3) {
            stabilityLevel = 'STABIL';
            stabilityDescription = 'PERFORMA ANDA CUKUP KONSISTEN. Ada sedikit variasi dalam akurasi dan waktu respons, namun masih dalam batas normal yang baik.';
        } else if (accuracyStdDev < 15 || timeStdDev < 6) {
            stabilityLevel = 'KURANG STABIL';
            stabilityDescription = 'PERFORMA ANDA MENUNJUKKAN VARIASI YANG CUKUP SIGNIFIKAN. Mungkin ada faktor kelelahan atau gangguan konsentrasi.';
        } else {
            stabilityLevel = 'TIDAK STABIL';
            stabilityDescription = 'PERFORMA ANDA SANGAT BERVARIASI. Ada fluktuasi besar dalam akurasi dan waktu respons. Ini bisa menunjukkan kelelahan, stress, atau gangguan konsentrasi yang signifikan.';
        }

        stabilityDescription += `<br><br><strong>ANALISIS DETAIL:</strong><br>`;
        stabilityDescription += `• TINGKAT STABILITAS: <strong>${stabilityLevel}</strong><br>`;
        stabilityDescription += `• STANDAR DEVIASI AKURASI: ${accuracyStdDev.toFixed(2)}%<br>`;
        stabilityDescription += `• STANDAR DEVIASI WAKTU: ${timeStdDev.toFixed(2)} detik<br>`;
        stabilityDescription += `• RATA-RATA AKURASI: ${accuracyMean.toFixed(1)}%<br>`;
        stabilityDescription += `• RATA-RATA WAKTU PER SOAL: ${timeMean.toFixed(2)} detik`;

        document.getElementById('stability-description').innerHTML = stabilityDescription;
    }

    createStabilityChart() {
        const ctx = document.getElementById('stability-chart').getContext('2d');

        const labels = this.slideResults.map((_, index) => `S${index + 1}`);
        const accuracies = this.slideResults.map(slide => slide.accuracy);
        const times = this.slideResults.map(slide => slide.averageTime);

        new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'AKURASI (%)',
                    data: accuracies,
                    borderColor: '#00ff00',
                    backgroundColor: 'rgba(0, 255, 0, 0.1)',
                    borderWidth: 3,
                    yAxisID: 'y',
                    tension: 0.2
                }, {
                    label: 'WAKTU RATA-RATA (detik)',
                    data: times,
                    borderColor: '#ff0844',
                    backgroundColor: 'rgba(255, 8, 68, 0.1)',
                    borderWidth: 3,
                    yAxisID: 'y1',
                    tension: 0.2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 2,
                plugins: {
                    title: {
                        display: true,
                        text: 'GRAFIK STABILITAS PENGERJAAN',
                        color: '#ff0844',
                        font: {
                            size: 14,
                            weight: 'bold'
                        }
                    },
                    legend: {
                        labels: {
                            color: '#fff',
                            font: {
                                size: 12,
                                weight: 'bold'
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        ticks: {
                            color: '#fff',
                            font: {
                                size: 10,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: '#333'
                        }
                    },
                    y: {
                        type: 'linear',
                        display: true,
                        position: 'left',
                        title: {
                            display: true,
                            text: 'AKURASI (%)',
                            color: '#00ff00',
                            font: {
                                size: 11,
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        max: 100,
                        ticks: {
                            color: '#00ff00',
                            font: {
                                size: 10,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: '#333'
                        }
                    },
                    y1: {
                        type: 'linear',
                        display: true,
                        position: 'right',
                        title: {
                            display: true,
                            text: 'WAKTU (detik)',
                            color: '#ff0844',
                            font: {
                                size: 11,
                                weight: 'bold'
                            }
                        },
                        min: 0,
                        max: 10,
                        ticks: {
                            color: '#ff0844',
                            font: {
                                size: 10,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            drawOnChartArea: false,
                            color: '#333'
                        }
                    }
                }
            }
        });
    }

    displaySlideResults() {
        const resultsList = document.getElementById('slide-results-list');
        resultsList.innerHTML = '';

        this.slideResults.forEach(result => {
            const resultDiv = document.createElement('div');
            resultDiv.className = 'slide-result';
            if (result.accuracy < 70) {
                resultDiv.classList.add('incorrect');
            }

            resultDiv.innerHTML = `
                <strong>SLIDE ${result.slideNumber}</strong><br>
                BENAR: ${result.correctAnswers}/${result.answeredQuestions}<br>
                AKURASI: ${result.accuracy.toFixed(1)}%<br>
                WAKTU RATA-RATA: ${result.averageTime.toFixed(2)}s
            `;

            resultsList.appendChild(resultDiv);
        });
    }

    restartTest() {
        // Reset semua state
        this.currentSlide = 0;
        this.currentQuestion = 0;
        this.remainingTime = this.timePerSlide;
        this.questions = [];
        this.answers = [];
        this.slideResults = [];
        this.startTime = null;

        // Clear timer
        if (this.timer) {
            clearInterval(this.timer);
        }

        // Reset display
        this.updateTimerDisplay();
        this.slideInfoElement.textContent = 'SLIDE 1/20';

        // Show instructions
        this.showSlide('instructions');
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new PsikotestApp();
});