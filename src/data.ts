import { Lesson } from "./types";

export const LESSONS: Lesson[] = [
  {
    id: "lesson1",
    title: "Lesson 1: Variables & Data Types",
    category: "Basics",
    objective: "Understand how Python stores game data like health, names, and speeds.",
    description: "In games, we need to remember information. We use variables (like boxes with labels) to store values! Variables can store strings (text), integers (whole numbers), and floats (decimals).",
    taskDescription: "Create a variable named 'player_name' and store your favorite hero name (e.g., 'Arthur') as a text string. Then, create a variable named 'health' and store the whole number 100.",
    startingCode: `# Write your Lesson 1 code below!
player_name = "Arthur"
health = 100

print("Player:", player_name)
print("Health:", health)
`,
    expectedKeywords: ["player_name", "health"],
    tips: "Remember that textual strings must be enclosed in double quotes (\"\") or single quotes (''). Whole numbers do not need quotes!"
  },
  {
    id: "lesson2",
    title: "Lesson 2: Basic Input & Output",
    category: "Basics",
    objective: "Learn how to ask the player questions using input() and show output via print().",
    description: "Games are interactive! We use print() to output information onto the screen, and input() to wait for the player to type something and press Enter.",
    taskDescription: "Write a short script that waits for player input using input('Choose your subclass (Warrior/Mage): ') and stores it in a variable named 'subclass'. Then, print a message welcoming them, for example: print('Welcome, brave', subclass)!",
    startingCode: `# Wait for the player to input their subclass
subclass = input("Choose your subclass (Warrior/Mage): ")

# Welcome the player with their choice
print("Welcome, brave", subclass)
`,
    expectedKeywords: ["input", "print", "subclass"],
    tips: "Using input() halts the game and waits for user text. Keep input prompt clean and friendly."
  },
  {
    id: "lesson3",
    title: "Lesson 3: If/Else Conditional Decisions",
    category: "Logic",
    objective: "Make the game react to situations, like check if player health reaches zero.",
    description: "Conditional checks allow games to branch! We use 'if', 'elif' (else if), and 'else' blocks to decide what code should run based on a condition being True or False.",
    taskDescription: "Set a variable 'enemy_health' to 45. Write an if/else block: if 'enemy_health' is less than or equal to 0, print 'Enemy defeated!'. Otherwise, print 'Enemy is still standing!'.",
    startingCode: `enemy_health = 45

# Write your if/else logic below!
if enemy_health <= 0:
    print("Enemy defeated!")
else:
    print("Enemy is still standing!")
`,
    expectedKeywords: ["if", "else", "enemy_health"],
    tips: "Don't forget the colon (:) at the end of 'if' and 'else' lines, and make sure lines under them are indented! Python is strict on indentation."
  },
  {
    id: "lesson4",
    title: "Lesson 4: Loops & Repeating Actions",
    category: "Logic",
    objective: "Repeat actions in games, like a multiplier cooldown timer or counting lives.",
    description: "Instead of writing the same line 100 times, we use loops! A 'while' loop runs as long as a condition is True. A 'for' loop iterates over a set of items or ranges.",
    taskDescription: "Write a 'while' loop that counts down from 5 to 1. Set a variable 'timer = 5'. Reduce 'timer' by 1 in each loop cycle and print the value of 'timer'. After the loop, print 'Go!'.",
    startingCode: `timer = 5

# Write your countdown loop below!
while timer > 0:
    print("Time remaining:", timer)
    timer = timer - 1  # Or: timer -= 1

print("Go!")
`,
    expectedKeywords: ["while", "timer", "print"],
    tips: "Ensure your loop reduces 'timer' inside the indented block or it will run forever (an infinite loop)!"
  },
  {
    id: "lesson5",
    title: "Lesson 5: Functions - Custom Actions",
    category: "Logic",
    objective: "Define reusable spells, damage calculations, or scoring tools.",
    description: "Functions are blocks of code that perform specific tasks. We define them with 'def', and can pass data (parameters) into them, returning a result with 'return'.",
    taskDescription: "Define a function named 'calculate_damage' that accepts two parameters: 'attack' and 'defense'. Inside, return the result of subtracting 'defense' from 'attack'. Call the function with 50 and 20, and print the resulting damage.",
    startingCode: `# Modify the function and write the call below!
def calculate_damage(attack, defense):
    damage = attack - defense
    return damage

final_dmg = calculate_damage(50, 20)
print("Dealt damage:", final_dmg)
`,
    expectedKeywords: ["def", "calculate_damage", "return"],
    tips: "Variables defined inside a function only exist within that function. This is called local scope!"
  },
  {
    id: "lesson6",
    title: "Lesson 6: Lists & Inventories",
    category: "Structures",
    objective: "Keep track of item systems, weapons lists, or map levels.",
    description: "Lists are used to store multiple items in a single variable. Lists are defined using square brackets [] and are separated by commas. You can append new items anytime.",
    taskDescription: "Create a list named 'inventory' containing 'sword', 'shield', and 'potion'. Add a new element 'crystal' to the list using inventory.append() and print the entire inventory list.",
    startingCode: `inventory = ["sword", "shield", "potion"]

# Append 'crystal' to the list and print it!
inventory.append("crystal")
print("My gear:", inventory)
`,
    expectedKeywords: ["inventory", "append"],
    tips: "Use inventory.append('item') to add elements to the end of the list. Indexes start at 0!"
  },
  {
    id: "lesson7",
    title: "Lesson 7: Python Modules & Libraries",
    category: "Structures",
    objective: "Use pre-made modules like the random library to make items drop or roll dice.",
    description: "Python has rich libraries we can import using the 'import' keyword. The 'random' module is essential in game development for rolling dice, picking loot, or positioning items randomly.",
    taskDescription: "Import the 'random' module. Create a variable 'dice_roll' and set it to a random number between 1 and 6 using random.randint(1, 6). Print 'You rolled a:' followed by the number.",
    startingCode: `# Import the library and write code below!
import random

dice_roll = random.randint(1, 6)
print("You rolled a:", dice_roll)
`,
    expectedKeywords: ["import", "random", "randint"],
    tips: "Always put 'import' statements at the very top of your game scripts."
  },
  {
    id: "milestone1",
    title: "Milestone 1: Guess the Number Game",
    category: "Game milestones",
    objective: "Build your first full-fledged game using random library, loops, and conditions.",
    description: "Great progress! Let's combine what we've learned to build an awesome Number Guessing Game. The computer will pick a secret number, and the player gets to guess until they guess correctly, getting hot/cold hints.",
    taskDescription: "Create a complete Number Guessing program. Create a secret number between 1 and 100. Set a loop allowing unlimited guesses. Inside, get player input, convert it to an integer using int(), and check if the guess is too high, too low, or if they successfully won!",
    startingCode: `import random

# Pick a secret number between 1 and 100
secret_number = random.randint(1, 100)
print("I'm thinking of a number between 1 and 100!")

# Write the guessing loop here!
# For example:
# while True:
#     guess = int(input("Enter your guess: "))
#     if guess < secret_number:
#         print("Too low!")
#     ...
`,
    expectedKeywords: ["import", "random", "randint", "while", "input", "int"],
    tips: "Remember that input() returns a string! Always wrap it in int(input()) if you want to compare numerical values."
  },
  {
    id: "milestone2",
    title: "Milestone 2: Rock Paper Scissors Game",
    category: "Game milestones",
    objective: "Build a game utilizing list choices, random picks, and advanced condition chains.",
    description: "Next classic! Write Rock Paper Scissors. The user chooses rock, paper, or scissors, and the computer selects its option randomly from a list. Then the game declares a win, loss, or tie.",
    taskDescription: "Create a Python script. Set a list 'options = [\"rock\", \"paper\", \"scissors\"]'. Ask the player for their move. Have the computer choose randomly using random.choice(options). Write conditions to decide the winner and loop until they write 'quit'.",
    startingCode: `import random

options = ["rock", "paper", "scissors"]
print("Welcome to Rock, Paper, Scissors! Type 'quit' to exit.")

# Ask player, choose randomly for computer, and decide!
player = input("Enter rock, paper, or scissors: ").lower()
computer = random.choice(options)
print("Computer chose:", computer)

# Write condition code here!
`,
    expectedKeywords: ["import", "random", "choice", "input"],
    tips: "Use strings in lower case (e.g., .lower()) to avoid matching issues based on capitalization!"
  },
  {
    id: "milestone3",
    title: "Milestone 3: AI-Powered Text Adventure Game",
    category: "Game milestones",
    objective: "Build a text-based immersive AI game utilizing dynamic choices.",
    description: "Welcome to the grand finale! You will combine Python scripts with AI-powered narration. In this Python program, you set up dynamic choices (paths like 'cave', 'castle', or 'forest'). Based on the user's choices, the story progresses.",
    taskDescription: "Create a text-based Python game with at least three branches of options (e.g., choosing a pathway or a weapon). Prompt the user to enter their choice, then print their dynamic consequences. Mention 'Coach Py' as the guiding AI character inside the narration!",
    startingCode: `# Create three branches for your game story!
print("You stand at a crossroad under a dark cosmic sky...")
print("Coach Py hands you three scrolls: [Cave, Forest, Castle]")

choice = input("Which scroll do you read? (cave/forest/castle): ").lower()

if choice == "cave":
    print("You enter a deep cavern filled with whispering light crystals.")
elif choice == "forest":
    print("An ancient forest paths open, singing melodies of magic.")
elif choice == "castle":
    print("The grand arches of the clock castle greet your hero's steps.")
else:
    print("You stand undecided as standard paths fade...")
`,
    expectedKeywords: ["if", "elif", "else", "input"],
    tips: "Let your creativity shine! Plan elegant outputs and multiple branching options."
  }
];
