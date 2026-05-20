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
    matchingPairs: {
        left: string;
        right: string;
    }[] | undefined;
    maxPoints?: number;
    pointPerChoice?: number;
}
interface PointStructure {
    ranges: {
        start: number;
        end: number;
        maxPoints: number;
        pointPerChoice: number;
    }[];
}
declare class TestGenerator {
    private allQuestions;
    private currentTest;
    private userAnswers;
    private currentIndex;
    private timerInterval;
    private timeRemaining;
    private pointStructures;
    constructor();
    private determineQuestionType;
    private getPointsForQuestion;
    init(): Promise<void>;
    generateTest(): void;
    private selectQuestionsWithTargetPoints;
    private normalizeAnswer;
    private getQuestionTypeLabel;
    private startTimer;
    private stopTimer;
    private updateTimerDisplay;
    private autoSubmitTest;
    calculateScore(): {
        score: number;
        maxScore: number;
        grade: number;
    };
    private calculateGrade;
    render(): void;
    renderInputs(q: Question): string;
    storeAnswer(questionId: number, value: any): void;
    storeMatching(questionId: number, leftValue: string, rightValue: string): void;
    updateProgress(): void;
    nextQuestion(): void;
    previousQuestion(): void;
    showResults(): void;
    private triggerConfetti;
    private getGradeDescription;
    restartTest(): void;
    setupEventListeners(): void;
}
//# sourceMappingURL=app.d.ts.map