# HOW TO INSTALL AND RUN THIS PROJECT ON A NEW COMPUTER

Welcome to **Career Canvas (Resume Builder)**!  
This guide explains step by step how to install and run this project on a new Windows computer, even if you have never set up a Node.js or MySQL project before.

---

## Project Folder Structure

```text
College_Project_Final_Submission/
├── public/
│   ├── login.html          # Login page
│   ├── index.html          # Create & Edit resume form (7 sections)
│   ├── resumes.html        # Saved resumes table (View, Edit, Delete)
│   ├── resume.html         # Formatted resume view & print page
│   ├── style.css           # Website styling
│   └── script.js           # Frontend validation & API calls
├── db.js                   # MySQL database connection & auto table setup
├── server.js               # Node.js + Express backend server
├── database.sql            # SQL script to create database & tables
├── package.json            # Project dependencies & scripts
├── package-lock.json       # Locked dependency versions
├── .env.example            # Sample database configuration file
├── .gitignore              # Keeps node_modules and .env out of Git
├── QUICK_START.txt         # Short summary of setup commands
└── README.md               # Complete setup guide (this file)
```

---

## STEP 1: Install the Required Software

Before running the project, install these three free tools on your Windows computer:

### 1.1 Install Node.js (LTS Version)
1. Go to the official Node.js website: https://nodejs.org/
2. Download the **LTS (Long Term Support)** Windows Installer (`.msi`).
3. Run the installer and click **Next** until it finishes (keep all default options checked).

### 1.2 Install MySQL Community Server 8.0 & MySQL Workbench
1. Go to the official MySQL Installer page: https://dev.mysql.com/downloads/installer/
2. Download the **MySQL Installer for Windows** (choose the larger offline installer or the web installer).
3. Run the installer and choose **Developer Default** (or **Custom** and select **MySQL Server 8.0** and **MySQL Workbench**).
4. During setup, when asked to set a **MySQL Root Password**, type a password you can easily remember (for example: `root123` or your own password) and **write it down**. You will need this password in Step 3 and Step 4.
5. Finish the installation with default settings (Port `3306`, Windows Service enabled).

### 1.3 Verify the Installations
1. Press `Win + R`, type `cmd`, and press **Enter** to open Command Prompt.
2. Run these commands:
   ```bat
   node -v
   npm -v
   ```
3. Both commands should print version numbers (for example, `v20.x.x` or `v24.x.x` and `10.x.x`).

---

## STEP 2: Extract the Project

1. Download `College_Project_Final_Submission.zip`.
2. Right-click the ZIP file and click **Extract All...**
3. Choose a simple location (for example, `Desktop` or `Documents`) and click **Extract**.
4. Open the extracted folder until you see files like `package.json`, `server.js`, and `database.sql`.
5. Click on the folder address bar at the top of File Explorer, type `cmd`, and press **Enter**.
   - This opens Command Prompt directly inside your project folder. (Keep this Command Prompt window open for Steps 5 and 6.)

---

## STEP 3: Set Up MySQL Database

1. Open **MySQL Workbench** from the Windows Start Menu.
2. Under **MySQL Connections**, click **Local instance MySQL80** (or your local MySQL connection).
3. Enter the **root password** you created during Step 1.2 and click **OK**.
4. In the top menu, click **File -> Open SQL Script...**
5. Browse to your extracted project folder and select `database.sql`, then click **Open**.
6. Click the **Lightning Bolt icon** (Execute) on the toolbar (or press `Ctrl + Shift + Enter`) to run the complete script.
7. Look at the **Schemas** panel on the left side and click the small **Refresh** icon:
   - Confirm you see the database **`career_canvas_db`**.
   - Expand `career_canvas_db` -> **Tables** and confirm you see **`users`** and **`resumes`**.

---

## STEP 4: Configure the `.env` File

1. Open your extracted project folder in File Explorer.
2. Find the file named **`.env.example`**.
3. Make a copy of `.env.example` in the same folder (`Ctrl + C`, then `Ctrl + V`).
4. Rename the copied file to exactly **`.env`** (make sure it does NOT end with `.txt`).
   - *Tip: If Windows hides file extensions, in File Explorer click **View -> Show -> File name extensions** so you can rename it cleanly to `.env`.*
5. Right-click `.env` -> **Open with -> Notepad**.
6. Edit the file so it looks like this, replacing `YOUR_MYSQL_PASSWORD` with the MySQL password you created in Step 1.2:
   ```env
   DB_HOST=localhost
   DB_PORT=3306
   DB_USER=root
   DB_PASSWORD=your_actual_mysql_password
   DB_NAME=career_canvas_db

   PORT=3000
   ```
7. Press `Ctrl + S` to save and close Notepad.

---

## STEP 5: Install Project Dependencies

Go back to the Command Prompt window inside your project folder and run:

```bat
npm install
```

**What this does:** It reads `package.json` and automatically downloads the required Node.js packages (`express`, `mysql2`, and `dotenv`) into a `node_modules` folder on your computer. Wait until it finishes without errors.

---

## STEP 6: Start the Project

In the same Command Prompt window, run:

```bat
npm start
```

**What successful startup looks like:**
```text
Connected to MySQL database "career_canvas_db" successfully.
Career Canvas server is running at http://localhost:3000
```

> Keep this Command Prompt window open while using the application. To stop the server later, press `Ctrl + C`.

---

## STEP 7: Open the Application

1. Open Chrome, Edge, or any web browser.
2. Go to:
   ```text
   http://localhost:3000
   ```
3. You will see the **Career Canvas Login** page.
4. Log in using the default student test account created by `database.sql`:
   - **Username:** `student`
   - **Password:** `12345`

---

## STEP 8: Verify CRUD Operations

Once logged in, verify all features work with MySQL:

1. **Create (Add a Record):**
   - On **Create Resume**, fill in Full Name, Email, and any resume details.
   - Click **BUILD MY RESUME**. You should see a success message and your formatted resume.
2. **Read (View Records):**
   - Click **Saved Resumes** in the top navigation bar.
   - Confirm your newly added resume appears in the table, and click **View** to preview it.
3. **Update (Edit a Record):**
   - Click **Edit** on a resume row (or **Edit This Resume** on the preview page).
   - Change any field and click **UPDATE RESUME**. Confirm the updated details appear.
4. **Delete (Remove a Record):**
   - Go to **Saved Resumes**, click **Delete** on a row, and confirm deletion.
5. **Confirm Database Persistence:**
   - Refresh the browser (`F5`) or stop (`Ctrl + C`) and restart (`npm start`) the server — any saved resumes remain stored in MySQL.

---

## STEP 9: Troubleshooting

- **Error: `ECONNREFUSED` or MySQL connection refused**
  - MySQL Server is not running. Press `Win + R`, type `services.msc`, press **Enter**, find **MySQL80**, right-click it, and click **Start**.
- **Error: `Access denied for user 'root'@'localhost'`**
  - The password in `.env` is wrong or still says `YOUR_MYSQL_PASSWORD`. Open `.env` in Notepad and set `DB_PASSWORD=` to your real MySQL root password, save, and run `npm start` again.
- **Error: `Unknown database 'career_canvas_db'`**
  - Make sure `DB_NAME=career_canvas_db` in `.env` and that you executed `database.sql` in MySQL Workbench (Step 3).
- **Error: `EADDRINUSE: address already in use :::3000` (Port 3000 already in use)**
  - Another program or an older server window is already using port 3000. Close any extra Command Prompt running `node server.js`, OR change `PORT=3000` in `.env` to `PORT=3001` and visit `http://localhost:3001`.
- **Error: `'npm' is not recognized as an internal or external command`**
  - Node.js was not installed or Command Prompt was open before installing Node.js. Install Node.js LTS (Step 1.1), then **close and reopen** Command Prompt.
- **Error: `Cannot find module 'express'` or `'mysql2'`**
  - You skipped Step 5 or ran the command in the wrong folder. Open Command Prompt inside the folder containing `package.json` and run `npm install`.
- **Login says `Invalid username or password.`**
  - Make sure you ran `database.sql` completely so the `users` table contains `student` / `12345`, and verify there are no extra spaces when typing the username or password.
