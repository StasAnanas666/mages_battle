//* создан репозиторий проекта на github
//https://github.com/StasAnanas666/mages_battle

//класс действия
class Action {
    constructor(actionName, damage, heal, mana, stamina, description) {
        this.name = actionName; //название действия
        this.damage = damage; //величина урона здоровью противника
        this.heal = heal; //величина восстановления здоровья игрока
        this.manaCost = mana; //затраты маны для выполнения действия
        this.stamina = stamina; //затраты выносливости для выполнения действия
        this.description = description;
    }
}

//набор атак/заклинаний
const playerActions = [
    new Action(
        "Огненный шар",
        15,
        0,
        10,
        0,
        "Огненный шар наносит 15 единиц урона здоровью противника",
    ),
    new Action(
        "Разряд молнии",
        20,
        0,
        15,
        0,
        "Разряд молнии наносит 20 единиц урона здоровью противника",
    ),
    new Action(
        "Малое исцеление",
        0,
        10,
        5,
        0,
        "Малое исцеление восстанавливает 10 единиц здоровья игрока",
    ),
    new Action(
        "Великое исцеление",
        0,
        50,
        25,
        0,
        "Великое исцеление восстанавливает 50 единиц здоровья игрока",
    ),
    new Action(
        "Стена мороза",
        50,
        0,
        45,
        0,
        "Стена мороза наносит урон в 50 единиц в течение 5 секунд",
    ),
];

class Wizard {
    constructor(name, actions) {
        this.name = name;
        this.maxHealth = 100; //максимальное количество жизней
        this.health = this.maxHealth; //текущее количество жизней
        this.maxMana = 50; //максимальное количество маны
        this.mana = this.maxMana; //текущее количество маны
        this.actions = actions;
    }

    //проверка возможности выполнения действия
    canCast(spellIndex) {
        //индекс действия должен быть в пределал массива
        if (spellIndex < 0 || spellIndex >= this.actions.length) return false;
        //если у игрока хватает маны на произнесение заклинания
        return this.mana >= this.actions[spellIndex].manaCost;
    }

    //выполнение действия
    castSpell(spellIndex, target) {
        const action = this.actions[spellIndex];

        if (this.mana < action.manaCost) {
            return `${this.name} не хватает маны для заклинания ${action.name}!`;
        }

        //уменьшаем ману игрока на стоимость действия
        this.mana -= action.manaCost;
        let result = `${this.name} использует ${action.name}`;

        // Обработка специальных эффектов
        if (action.name === "Разряд молнии") {
            if (Math.random() < 0.7) {
                // 70% шанс попадания
                target.health -= action.damage;
                result += ` и наносит ${action.damage} урона!`;
            } else {
                result += ", но молния промахивается!";
            }
        } else {
            // Стандартная обработка
            if (action.damage > 0) {
                target.health -= action.damage;
                result += ` и наносит ${action.damage} урона`;
            }

            if (action.heal > 0) {
                this.health += action.heal;
                result += `, восстанавливая ${action.heal} здоровья`;
            }
        }

        // Ограничение здоровья до максимума
        this.health = Math.min(this.health, this.maxHealth);

        return result + ".";
    }

    //восполнение маны
    regenerateMana() {
        const oldMana = this.mana; //количество маны до увеличения
        this.mana += 10;
        // Ограничение маны до максимума
        if (this.mana > this.maxMana) this.mana = this.maxMana;
        return this.mana - oldMana;
    }

    //жив ли персонаж
    isAlive() {
        return this.health > 0;
    }

    getStatus() {
        return `${this.name}: ❤️ ${this.health} | ✨ ${this.mana}`;
    }

    //список доступных действий
    getAvailableSpells() {
        const availableSpellsList = document.createElement("ol");
        let li;

        this.actions.forEach((action) => {
            li = document.createElement("li");
            const manaInfo = this.mana >= action.manaCost ? "✓" : "✗";
            li.textContent = `${action.name} (${action.manaCost} маны) [${manaInfo}] - ${action.description}`;
            availableSpellsList.appendChild(li);
        });
        li.textContent = "Пропустить ход (восстановить ману)";
        li.value = 0;
        availableSpellsList.appendChild(li);
        return availableSpellsList;
    }
}

class Game {
    constructor() {
        this.player = new Wizard("Игрок", playerActions);
        this.computer = new Wizard("Компьютер", playerActions);
        this.round = 1;
        this.gameOver = false;
    }

    displayStatus() {
        roundInfoBlock.children[0].textContent = `${"=".repeat(50)}`;
        roundInfoBlock.children[1].textContent = `РАУНД ${this.round}`;
        roundInfoBlock.children[2].textContent = `${"=".repeat(50)}`;
        roundInfoBlock.children[3].textContent = this.player.getStatus();
        roundInfoBlock.children[4].textContent = this.computer.getStatus();
        roundInfoBlock.children[5].textContent = `${"=".repeat(50)}`;
        // console.log("\n" + "=".repeat(50));
        // console.log(`РАУНД ${this.round}`);
        // console.log("=".repeat(50));
        // console.log(this.player.getStatus());
        // console.log(this.computer.getStatus());
        // console.log("=".repeat(50) + "\n");
    }

    computerTurn() {
        console.log("\n=== ХОД КОМПЬЮТЕРА ===");

        // Компьютер выбирает заклинание
        //фильтрация списка действий по возможности их выполнения
        const availableSpells = this.computer.actions
            .map((_, index) => index)
            .filter((index) => this.computer.canCast(index));

        if (availableSpells.length === 0 || Math.random() < 0.2) {
            // 20% шанс пропустить ход для восстановления маны
            const restored = this.computer.regenerateMana();
            console.log(
                `Компьютер пропускает ход и восстанавливает ${restored} маны.`,
            );
            return;
        }

        // Стратегия компьютера
        let spellIndex;
        if (this.computer.health < 30) {
            // Если здоровье мало, пытаемся исцелиться
            //выбираем из списка доступных заклинаний те, которые восстанавливают здоровье
            const healSpells = availableSpells.filter(
                (i) => this.computer.actions[i].heal > 0,
            );
            spellIndex =
                healSpells.length > 0
                    ? healSpells[Math.floor(Math.random() * healSpells.length)]
                    : availableSpells[
                          Math.floor(Math.random() * availableSpells.length)
                      ];
        } else if (this.player.health < 25) {
            // Если у игрока мало здоровья, добиваем
            //выбираем из списка доступных заклинаний те, которые наносят урон
            const damageSpells = availableSpells.filter(
                (i) => this.computer.actions[i].damage > 0,
            );
            spellIndex =
                damageSpells.length > 0
                    ? damageSpells[
                          Math.floor(Math.random() * damageSpells.length)
                      ]
                    : availableSpells[
                          Math.floor(Math.random() * availableSpells.length)
                      ];
        } else {
            // Случайный выбор из доступных
            spellIndex =
                availableSpells[
                    Math.floor(Math.random() * availableSpells.length)
                ];
        }

        console.log(this.computer.castSpell(spellIndex, this.player));
    }

    playerTurn(choice) {
        if (choice === 0) {
            const restored = this.player.regenerateMana();
            console.log(
                `Вы пропускаете ход и восстанавливаете ${restored} маны.`,
            );
            return true;
        }

        const spellIndex = choice - 1;

        if (spellIndex < 0 || spellIndex >= this.player.actions.length) {
            console.log("Неверный выбор заклинания!");
            return false;
        }

        if (!this.player.canCast(spellIndex)) {
            console.log("Недостаточно маны для этого заклинания!");
            return false;
        }

        console.log(this.player.castSpell(spellIndex, this.computer));
        return true;
    }

    checkGameOver() {
        if (!this.player.isAlive()) {
            console.log("\n" + "💀".repeat(50));
            console.log("ВЫ ПРОИГРАЛИ! Компьютер победил!");
            console.log("💀".repeat(50));
            this.gameOver = true;
            return true;
        }

        if (!this.computer.isAlive()) {
            console.log("\n" + "🎉".repeat(50));
            console.log("ВЫ ПОБЕДИЛИ! Компьютер повержен!");
            console.log("🎉".repeat(50));
            this.gameOver = true;
            return true;
        }

        return false;
    }

    playRound() {
        if (this.gameOver) return;

        //console.clear();

        //console.log("🎮 БИТВА МАГОВ 🎮");
        //console.log("=".repeat(30));

        this.displayStatus();

        // Показываем доступные заклинания
        playerAvailableSpells.appendChild(this.player.getAvailableSpells());

        // Получаем выбор игрока через prompt
        let choice;
        let validInput = false;

        // while (!validInput) {
        //     let input;
        //     const playerChoiceLabel = document.createElement("label");
        //     playerChoiceLabel.textContent =
        //         "Выберите заклинание (1-6) или 0 для пропуска хода:";
        //     const playerChoiceInput = document.createElement("input");
        //     playerChoiceInput.setAttribute("type", "text");

        //     document.addEventListener("keydown", (e) => {
        //         if (e.key === "Enter") {
        //             if (playerChoiceInput.value !== null) {
        //                 input = playerChoiceInput.value;
        //             }
        //         }
        //     });

        //     choice = +input;

        //     if (isNaN(choice) || choice < 0 || choice > 6) {
        //         console.log("Пожалуйста, введите число от 0 до 6!");
        //     } else {
        //         validInput = true;
        //     }
        // }

        // Ход игрока
        console.log("\n=== ВАШ ХОД ===");
        if (!this.playerTurn(choice)) {
            console.log("Попробуйте еще раз!");
            return this.playRound(); // Повторяем ход
        }

        if (this.checkGameOver()) return;

        // Восстановление маны компьютера
        this.computer.regenerateMana();

        // Ход компьютера
        this.computerTurn();

        this.checkGameOver();

        if (!this.gameOver) {
            // Восстановление маны игрока
            const restored = this.player.regenerateMana();
            console.log(`\nВы восстанавливаете ${restored} маны.`);
            this.round++;
        }
    }

    start() {
        // console.clear();
        // console.log("🎮 БИТВА МАГОВ 🎮");
        // console.log("=".repeat(30));
        // console.log("Правила игры:");
        // console.log("- У каждого мага 100 здоровья и 50 маны");
        // console.log("- Мана восстанавливается каждый раунд");
        // console.log("- Выберите заклинание для атаки или исцеления");
        // console.log("- Чтобы пропустить ход и восстановить ману, введите 0");
        // console.log("- Для победы нужно победить противника");
        // console.log("=".repeat(30));

        this.gameLoop();
    }

    gameLoop() {
        while (!this.gameOver) {
            this.playRound();

            // if (!this.gameOver) {
            //     console.log("\n" + "-".repeat(30));
            //     console.log("Нажмите Enter для продолжения...");
            //     // Ждем нажатия любой клавиши (в браузере через prompt)
            //     prompt("Нажмите OK для продолжения...");
            // }
        }

        console.log(
            `\nИгра завершена. Длительность: ${this.round - 1} раундов.`,
        );
        console.log("Обновите страницу для новой игры.");
    }
}

// Запуск игры при загрузке страницы
//console.log("Загрузка игры 'Битва магов'...");
//console.log("Для начала игры введите: game.start()");

//console.clear();
//console.log("🎮 БИТВА МАГОВ - Готов к игре! 🎮");

const roundInfoBlock = document.querySelector(".round-info");
const playerAvailableSpells = document.querySelector(
    ".player-available-spells",
);

// Создаем глобальную переменную для доступа из консоли браузера
const game = new Game();
game.start();
