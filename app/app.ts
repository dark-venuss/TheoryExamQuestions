interface RawQuestion {
    id: number;
    pitanje: string;
    ponudjeni_odgovori: string[];
    tacni_odgovori: string | string[];
}
interface Question {
    id: number;
    type: 'single' | 'multiple' | 'fill' | 'matching';
    text: string;
    options: string[] | undefined;
    correctAnswers: string[];
    isMatching?: boolean;
    matchingPairs: { left: string; right: string }[] | undefined;
    maxPoints?: number;
    pointPerChoice?: number;
}
interface PointStructure {
    ranges: { start: number; end: number; maxPoints: number; pointPerChoice: number }[];
}
class TestGenerator {
    private allQuestions: Question[] = [];
    private currentTest: Question[] = [];
    private userAnswers: Map<number, any> = new Map();
    private currentIndex: number = 0;
    private timerInterval: number | null = null;
    private timeRemaining: number = 120 * 60;
    private pointStructures = {
        single: [
            { start: 1, end: 6, maxPoints: 1, pointPerChoice: 1 },
            { start: 71, end: 77, maxPoints: 1, pointPerChoice: 1 },
            { start: 161, end: 168, maxPoints: 1, pointPerChoice: 1 },
            { start: 188, end: 192, maxPoints: 1, pointPerChoice: 1 },
            { start: 208, end: 213, maxPoints: 1, pointPerChoice: 1 },
            { start: 7, end: 21, maxPoints: 2, pointPerChoice: 2 },
            { start: 77, end: 93, maxPoints: 2, pointPerChoice: 2 },
            { start: 169, end: 174, maxPoints: 2, pointPerChoice: 2 },
            { start: 193, end: 196, maxPoints: 2, pointPerChoice: 2 },
            { start: 214, end: 226, maxPoints: 2, pointPerChoice: 2 }
        ],
        multiple: [
            { start: 22, end: 24, maxPoints: 1, pointPerChoice: 0.5 },
            { start: 25, end: 30, maxPoints: 1.5, pointPerChoice: 0.5 },
            { start: 94, end: 98, maxPoints: 1.5, pointPerChoice: 0.5 },
            { start: 197, end: 198, maxPoints: 1.5, pointPerChoice: 0.5 },
            { start: 227, end: 230, maxPoints: 1.5, pointPerChoice: 0.5 },
            { start: 31, end: 39, maxPoints: 2, pointPerChoice: 1 },
            { start: 99, end: 106, maxPoints: 2, pointPerChoice: 1 },
            { start: 175, end: 176, maxPoints: 2, pointPerChoice: 1 },
            { start: 199, end: 199, maxPoints: 2, pointPerChoice: 1 },
            { start: 231, end: 242, maxPoints: 2, pointPerChoice: 1 },
            { start: 40, end: 41, maxPoints: 3, pointPerChoice: 1 },
            { start: 107, end: 107, maxPoints: 3, pointPerChoice: 1 },
            { start: 177, end: 178, maxPoints: 3, pointPerChoice: 1 },
            { start: 200, end: 202, maxPoints: 3, pointPerChoice: 1 },
            { start: 243, end: 246, maxPoints: 3, pointPerChoice: 1 }
        ],
        fill: [
            { start: 247, end: 247, maxPoints: 1, pointPerChoice: 1 },
            { start: 249, end: 249, maxPoints: 1, pointPerChoice: 1 },
            { start: 108, end: 108, maxPoints: 1.5, pointPerChoice: 1.5 },
            { start: 203, end: 203, maxPoints: 1.5, pointPerChoice: 1.5 },
            { start: 42, end: 48, maxPoints: 2, pointPerChoice: 2 },
            { start: 49, end: 57, maxPoints: 3, pointPerChoice: 3 },
            { start: 109, end: 111, maxPoints: 3, pointPerChoice: 3 },
            { start: 179, end: 179, maxPoints: 3, pointPerChoice: 3 },
            { start: 112, end: 112, maxPoints: 4, pointPerChoice: 4 }
        ],
        matching: [
            { start: 250, end: 250, maxPoints: 1.5, pointPerChoice: 0.5 },
            { start: 180, end: 182, maxPoints: 1.5, pointPerChoice: 0.375 },
            { start: 58, end: 65, maxPoints: 2, pointPerChoice: 0.5 },
            { start: 113, end: 114, maxPoints: 2, pointPerChoice: 0.5 },
            { start: 183, end: 184, maxPoints: 2, pointPerChoice: 0.5 },
            { start: 204, end: 205, maxPoints: 2, pointPerChoice: 0.5 },
            { start: 66, end: 67, maxPoints: 2.5, pointPerChoice: 0.5 },
            { start: 115, end: 115, maxPoints: 2.5, pointPerChoice: 0.5 },
            { start: 251, end: 252, maxPoints: 2.5, pointPerChoice: 0.5 },
            { start: 254, end: 257, maxPoints: 3, pointPerChoice: 1 },
            { start: 185, end: 185, maxPoints: 3, pointPerChoice: 0.6 },
            { start: 68, end: 69, maxPoints: 3, pointPerChoice: 0.5 },
            { start: 186, end: 187, maxPoints: 3, pointPerChoice: 0.5 },
            { start: 70, end: 70, maxPoints: 4, pointPerChoice: 1 },
            { start: 206, end: 207, maxPoints: 4, pointPerChoice: 1 }
        ]
    };
    constructor() {
        this.init();
    }
    private determineQuestionType(q: RawQuestion): Question {
        const hasOptions = q.ponudjeni_odgovori && q.ponudjeni_odgovori.length > 0;
        const correctAnswers = Array.isArray(q.tacni_odgovori) 
            ? q.tacni_odgovori 
            : [q.tacni_odgovori];
        let type: 'single' | 'multiple' | 'fill' | 'matching' = 'fill';
        let isMatching = false;
        let matchingPairs: { left: string; right: string }[] = [];
        if (correctAnswers.some(ans => ans.includes('->'))) {
            type = 'matching';
            isMatching = true;
            matchingPairs = correctAnswers.map(ans => {
                const parts = ans.split('->').map(s => s.trim());
                const left = parts[0];
                const right = parts[1];
                return { 
                    left: left !== undefined ? left : '', 
                    right: right !== undefined ? right : '' 
                };
            });
        } else if (hasOptions) {
            type = correctAnswers.length > 1 ? 'multiple' : 'single';
        } else {
            type = 'fill';
        }
        const { maxPoints, pointPerChoice } = this.getPointsForQuestion(q.id, type);
        return {
            id: q.id,
            type,
            text: q.pitanje,
            options: hasOptions ? q.ponudjeni_odgovori : undefined,
            correctAnswers,
            isMatching,
            matchingPairs,
            maxPoints,
            pointPerChoice
        };
    }
    private getPointsForQuestion(questionId: number, type: 'single' | 'multiple' | 'fill' | 'matching'): { maxPoints: number; pointPerChoice: number } {
        const structures = this.pointStructures[type];
        for (const range of structures) {
            if (questionId >= range.start && questionId <= range.end) {
                return { maxPoints: range.maxPoints, pointPerChoice: range.pointPerChoice };
            }
        }
        return { maxPoints: 2, pointPerChoice: 2 };
    }
    async init() {
        try {
            const response = await fetch('app/questions.json');
            if (!response.ok) throw new Error(`Neuspešno učitavanje pitanja: ${response.status}`);
            const rawQuestions: RawQuestion[] = await response.json();
            console.log(`Učitano ${rawQuestions.length} pitanja`);
            this.allQuestions = rawQuestions.map(q => this.determineQuestionType(q));
            console.log(`Procesovano ${this.allQuestions.length} pitanja`);
            this.generateTest();
            console.log(`Napravljen test sa ${this.currentTest.length} pitanja`);
            if (this.currentTest.length === 0) {
                throw new Error('nema pitanja koja su generisana za test :(');
            }
            this.render();
            this.setupEventListeners();
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            console.error('Greška prilikom inicijalizovanja testa:', errorMessage);
            const container = document.getElementById('question-container');
            if (container) {
                container.innerHTML = `<div class="error-message">Greška: ${errorMessage}</div>`;
            }
        }
    }
    generateTest() {
        this.currentTest = [];
        const ranges = [
            { min: 1, max: 70, percentage: 0.35 },
            { min: 71, max: 115, percentage: 0.20 },
            { min: 161, max: 187, percentage: 0.10 },
            { min: 188, max: 207, percentage: 0.05 },
            { min: 208, max: 257, percentage: 0.30 }
        ];
        const totalQuestions = 50;
        const questionsPerRange = ranges.map(range => ({
            range,
            count: Math.round(range.percentage * totalQuestions)
        }));
        let totalCount = questionsPerRange.reduce((sum, item) => sum + item.count, 0);
        if (totalCount !== totalQuestions && questionsPerRange.length > 0) {
            const diff = totalQuestions - totalCount;
            questionsPerRange[0]!.count += diff;
        }
        const requiredTypes = {
            single: 14,
            multiple: 16,
            fill: 10,
            matching: 10
        };
        let selected: Question[] = [];
        for (const { range, count } of questionsPerRange) {
            const rangeQuestions = this.allQuestions.filter(q => q.id >= range.min && q.id <= range.max);
            const shuffled = rangeQuestions.sort(() => 0.5 - Math.random());
            const byType: { [key: string]: Question[] } = {
                single: [],
                multiple: [],
                fill: [],
                matching: []
            };
            for (const q of shuffled) {
                const type = q.type as string;
                if (byType[type] !== undefined) {
                    byType[type]!.push(q);
                }
            }
            let rangeSelected: Question[] = [];
            for (const type in byType) {
                const typeArray = byType[type];
                if (!typeArray) continue;
                const typeKey = type as keyof typeof requiredTypes;
                const remaining = (requiredTypes[typeKey] || 0) - selected.filter(q => q.type === type).length;
                const percentOfRange = count / totalQuestions;
                const targetForType = Math.round(percentOfRange * (requiredTypes[typeKey] || 0));
                const toTake = Math.min(targetForType, remaining, typeArray.length);
                rangeSelected.push(...typeArray.slice(0, toTake));
            }
            if (rangeSelected.length < count) {
                const needed = count - rangeSelected.length;
                const notSelected = shuffled.filter(q => !rangeSelected.includes(q));
                rangeSelected.push(...notSelected.slice(0, needed));
            }
            selected.push(...rangeSelected);
        }
        const typeKeys: Array<keyof typeof requiredTypes> = ['single', 'multiple', 'fill', 'matching'];
        for (const type of typeKeys) {
            const currentCount = selected.filter(q => q.type === type).length;
            const needed = requiredTypes[type] - currentCount;
            if (needed > 0) {
                const available = this.allQuestions.filter(q => q.type === type && !selected.includes(q));
                selected.push(...available.slice(0, needed));
            } else if (needed < 0) {
                const toRemove = selected.filter(q => q.type === type).slice(needed);
                selected = selected.filter(q => !toRemove.includes(q));
            }
        }
        this.currentTest = selected.slice(0, 50);
        console.log(`Konačni test: ${this.currentTest.length} questions`);
        console.log(`Single: ${this.currentTest.filter(q => q.type === 'single').length}, Multiple: ${this.currentTest.filter(q => q.type === 'multiple').length}, Fill: ${this.currentTest.filter(q => q.type === 'fill').length}, Matching: ${this.currentTest.filter(q => q.type === 'matching').length}`);
        console.log(`Max bodova: ${this.currentTest.reduce((sum, q) => sum + (q.maxPoints || 2), 0)}`);
        this.currentTest.sort(() => 0.5 - Math.random());
        this.currentIndex = 0;
        this.userAnswers.clear();
        this.stopTimer();
        this.timeRemaining = 120 * 60;
        this.startTimer();
    }
    private selectQuestionsWithTargetPoints(questions: Question[], maxCount: number, totalTarget: number, otherPoints: number): Question[] {
        const shuffled = [...questions].sort(() => 0.5 - Math.random());
        let selected: Question[] = [];
        let currentPoints = 0;
        const remainingTarget = totalTarget - otherPoints;
        const typeTarget = remainingTarget * (maxCount === 28 ? 0.35 : maxCount === 12 ? 0.30 : 0.35);
        for (const q of shuffled) {
            if (selected.length >= maxCount) break;
            const newTotal = currentPoints + (q.maxPoints || 2);
            const isClose = Math.abs(newTotal - typeTarget) < Math.abs(currentPoints - typeTarget);
            const hasSpace = selected.length < maxCount;
            if (hasSpace && (isClose || selected.length < Math.ceil(maxCount * 0.3))) {
                selected.push(q);
                currentPoints = newTotal;
            }
        }
        if (selected.length < Math.min(maxCount, Math.ceil(maxCount * 0.7))) {
            for (const q of shuffled) {
                if (selected.includes(q)) continue;
                if (selected.length >= maxCount) break;
                selected.push(q);
                currentPoints += q.maxPoints || 2;
            }
        }
        return selected;
    }
    private normalizeAnswer(ans: string): string {
        return ans.toString().trim().toLowerCase();
    }
    private getQuestionTypeLabel(type: 'single' | 'multiple' | 'fill' | 'matching'): string {
        const labels: { [key: string]: string } = {
            'single': 'JEDAN ODGOVOR',
            'multiple': 'VIŠE ODGOVORA',
            'fill': 'POPUNITI',
            'matching': 'SPAJANJE'
        };
        return labels[type] || type.toUpperCase();
    }
    private startTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
        }
        this.timerInterval = setInterval(() => {
            this.timeRemaining--;
            this.updateTimerDisplay();
            if (this.timeRemaining <= 0) {
                this.stopTimer();
                this.autoSubmitTest();
            }
        }, 1000);
    }
    private stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    private updateTimerDisplay() {
        const timerElement = document.getElementById('timer');
        if (!timerElement) return;
        const minutes = Math.floor(this.timeRemaining / 60);
        const seconds = this.timeRemaining % 60;
        const formattedTime = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
        timerElement.textContent = `Preostalo vreme: ${formattedTime}`;
        if (this.timeRemaining <= 300) {
            timerElement.classList.add('timer-warning');
        } else {
            timerElement.classList.remove('timer-warning');
        }
    }
    private autoSubmitTest() {
        this.showResults();
    }
    calculateScore(): { score: number; maxScore: number; grade: number } {
        let score = 0;
        let maxScore = 0;
        this.currentTest.forEach(q => {
            const points = q.maxPoints || 2;
            maxScore += points;
            const userAns = this.userAnswers.get(q.id);
            if (userAns === undefined || userAns === null) {
                return;
            }
            let earnedPoints = 0;
            if (q.type === 'single' || q.type === 'fill') {
                if (userAns && q.correctAnswers[0] && 
                    this.normalizeAnswer(userAns) === this.normalizeAnswer(q.correctAnswers[0])) {
                    earnedPoints = points;
                }
            } else if (q.type === 'multiple') {
                const userAnswersArray = Array.isArray(userAns) ? userAns : [userAns];
                const normalizedUser = userAnswersArray.map(a => this.normalizeAnswer(a)).sort();
                const normalizedCorrect = q.correctAnswers.map(a => this.normalizeAnswer(a)).sort();
                const allUserAnswersCorrect = normalizedUser.every(ans => normalizedCorrect.includes(ans));
                if (allUserAnswersCorrect && normalizedUser.length > 0) {
                    earnedPoints = normalizedUser.length * (q.pointPerChoice || 1);
                } else if (normalizedUser.length === normalizedCorrect.length &&
                    normalizedUser.every((val, idx) => val === normalizedCorrect[idx])) {
                    earnedPoints = points;
                }
            } else if (q.type === 'matching') {
                const userMatches = userAns as { [key: string]: string };
                let correctCount = 0;
                let hasWrongAnswers = false;
                if (q.matchingPairs) {
                    for (const pair of q.matchingPairs) {
                        const normalizedExpected = this.normalizeAnswer(pair.right);
                        const normalizedUser = this.normalizeAnswer(userMatches[pair.left] || '');
                        if (normalizedUser === '') {
                            continue;
                        } else if (normalizedUser === normalizedExpected) {
                            correctCount++;
                        } else {
                            hasWrongAnswers = true;
                            break;
                        }
                    }
                }
                if (!hasWrongAnswers && correctCount > 0) {
                    earnedPoints = correctCount * (q.pointPerChoice || 0.5);
                }
            }
            score += earnedPoints;
        });
        const grade = this.calculateGrade(score);
        return { score: Math.round(score * 2) / 2, maxScore, grade };
    }
    private calculateGrade(score: number): number {
        if (score < 50.5) return 1;
        if (score < 63.5) return 2;
        if (score < 75.5) return 3;
        if (score < 87.5) return 4;
        return 5;
    }
    render() {
        const container = document.getElementById('question-container')!;
        if (!this.currentTest || this.currentTest.length === 0) {
            container.innerHTML = `<div class="error-message">Nema učitanih pitanja. Molimo osvežite stranicu.</div>`;
            return;
        }
        if (this.currentIndex >= this.currentTest.length) {
            this.currentIndex = 0;
        }
        const q = this.currentTest[this.currentIndex];
        if (!q) {
            container.innerHTML = `<div class="error-message">Greška pri učitavanju pitanja. Molimo osvežite stranicu.</div>`;
            return;
        }
        container.innerHTML = `
            <div class="question-card">
                <h3>Pitanje ${this.currentIndex + 1} od ${this.currentTest.length}</h3>
                <p class="question-type">${this.getQuestionTypeLabel(q.type)} (${q.maxPoints} poen/poena)</p>
                <p class="question-text">${q.text}</p>
                <div class="options">
                    ${this.renderInputs(q)}
                </div>
            </div>
        `;
        this.updateProgress();
    }
    renderInputs(q: Question): string {
        if (q.type === 'single') {
            return q.options!.map((opt, idx) => {
                const id = `q${q.id}_opt${idx}`;
                return `
                    <label>
                        <input type="radio" id="${id}" name="q${q.id}" value="${opt}" 
                        ${this.userAnswers.get(q.id) === opt ? 'checked' : ''} 
                        onChange="window.testGen.storeAnswer(${q.id}, '${opt.replace(/'/g, "\\'")}')"> 
                        ${opt}
                    </label>
                `;
            }).join('');
        } else if (q.type === 'multiple') {
            const selected = this.userAnswers.get(q.id) || [];
            return q.options!.map((opt, idx) => {
                const id = `q${q.id}_opt${idx}`;
                return `
                    <label>
                        <input type="checkbox" id="${id}" name="q${q.id}" value="${opt}" 
                        ${selected.includes(opt) ? 'checked' : ''} 
                        onChange="window.testGen.storeAnswer(${q.id}, null)"> 
                        ${opt}
                    </label>
                `;
            }).join('');
        } else if (q.type === 'fill') {
            const currentAnswer = this.userAnswers.get(q.id) || '';
            return `
                <input type="text" class="fill-input" value="${currentAnswer}" 
                placeholder="Otkucajte odgovor..." 
                onChange="window.testGen.storeAnswer(${q.id}, this.value)">
            `;
        } else if (q.type === 'matching') {
            const userMatches = this.userAnswers.get(q.id) || {};
            return q.matchingPairs!.map((pair, idx) => {
                const dropdownId = `match_${q.id}_${idx}`;
                const rightOptions = q.matchingPairs!.map(p => p.right);
                const currentValue = userMatches[pair.left] || '';
                return `
                    <div class="matching-pair">
                        <span class="match-left">${pair.left}</span>
                        <select id="${dropdownId}" onChange="window.testGen.storeMatching(${q.id}, '${pair.left.replace(/'/g, "\\'")}', this.value)">
                            <option value="">-- Izaberite --</option>
                            ${rightOptions.map(opt => `<option value="${opt}" ${currentValue === opt ? 'selected' : ''}>${opt}</option>`).join('')}
                        </select>
                    </div>
                `;
            }).join('');
        }
        return '';
    }
    storeAnswer(questionId: number, value: any) {
        const q = this.currentTest.find(q => q.id === questionId);
        if (!q) return;
        if (q.type === 'multiple') {
            const checkboxes = document.querySelectorAll(`input[name="q${questionId}"]`) as NodeListOf<HTMLInputElement>;
            const selected = Array.from(checkboxes)
                .filter(cb => cb.checked)
                .map(cb => cb.value);
            this.userAnswers.set(questionId, selected);
        } else {
            this.userAnswers.set(questionId, value);
        }
    }
    storeMatching(questionId: number, leftValue: string, rightValue: string) {
        const current = this.userAnswers.get(questionId) || {};
        current[leftValue] = rightValue;
        this.userAnswers.set(questionId, current);
    }
    updateProgress() {
        const fill = document.getElementById('progress-fill')!;
        fill.style.width = `${((this.currentIndex + 1) / 50) * 100}%`;
        const prevBtn = document.getElementById('prev-btn') as HTMLButtonElement;
        const nextBtn = document.getElementById('next-btn') as HTMLButtonElement;
        if (prevBtn) {
            prevBtn.disabled = this.currentIndex === 0;
        }
        if (nextBtn) {
            nextBtn.disabled = false;
        }
    }
    nextQuestion() {
        if (this.currentIndex < 49) {
            this.currentIndex++;
            this.render();
        } else {
            this.showResults();
        }
    }
    previousQuestion() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.render();
        }
    }
    showResults() {
        this.stopTimer();
        const { score, maxScore, grade } = this.calculateScore();
        const container = document.getElementById('question-container')!;
        const gradeText = this.getGradeDescription(grade);
        let congratsMessage = '';
        let confettiTriggered = false;
        
        if (grade >= 2) {
            congratsMessage = `<p class="congratulations">🎉 Čestitam! Položili ste test! 🎉</p>`;
            confettiTriggered = true;
        }
        container.innerHTML = `
            <div class="results-card">
                <h2>Test je završen!</h2>
                <p class="score">Rezultat: ${score} / ${maxScore}</p>
                <p class="grade">Ocena: <strong>${grade}</strong> (${gradeText})</p>
                ${congratsMessage}
                <button onclick="window.testGen.restartTest()" class="btn btn-primary">Ponovi test</button>
            </div>
        `;
        document.getElementById('progress-fill')!.style.width = '100%';
        if (confettiTriggered) {
            this.triggerConfetti(grade);
        }
    }
    private triggerConfetti(grade: number) {
        const confetti = (window as any).confetti;
        if (!confetti) return;
        if (grade === 5) {
            for (let i = 0; i < 3; i++) {
                setTimeout(() => {
                    confetti({
                        particleCount: 200,
                        spread: 70,
                        origin: { x: Math.random(), y: Math.random() - 0.2 },
                        colors: ['#FFD700', '#FF6B6B', '#4ECDC4', '#95E1D3', '#F38181']
                    });
                }, i * 300);
            }
            setTimeout(() => {
                confetti({
                    particleCount: 250,
                    spread: 360,
                    origin: { x: 0.5, y: 0.5 },
                    colors: ['#FFD700', '#FF6B6B', '#4ECDC4']
                });
            }, 900);
        } else {
            confetti({
                particleCount: 100,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#FFD700', '#4ECDC4', '#95E1D3']
            });
            setTimeout(() => {
                confetti({
                    particleCount: 100,
                    spread: 70,
                    origin: { y: 0.6 },
                    colors: ['#FF6B6B', '#F38181', '#FFD700']
                });
            }, 300);
        }
    }
    private getGradeDescription(grade: number): string {
        const descriptions: { [key: number]: string } = {
            1: 'Nedovoljan',
            2: 'Dovoljan',
            3: 'Dobar',
            4: 'Vrlo dobar',
            5: 'Odličan'
        };
        return descriptions[grade] || 'Nepoznata ocena';
    }
    restartTest() {
        this.stopTimer();
        this.generateTest();
        this.render();
    }
    setupEventListeners() {
        document.getElementById('next-btn')?.addEventListener('click', () => {
            this.nextQuestion();
        });
        document.getElementById('prev-btn')?.addEventListener('click', () => {
            this.previousQuestion();
        });
        document.getElementById('reset-btn')?.addEventListener('click', () => {
            if (confirm("Da li stvarno želite da restartujete test? Sve što ste uneli će biti zaboravljeno.")) {
                this.restartTest();
            }
        });
    }
}
(window as any).testGen = new TestGenerator();