document.addEventListener('DOMContentLoaded', () => {
    // Login Logic
    const loginOverlay = document.getElementById('login-overlay');
    const loginBtn = document.getElementById('login-btn');
    const usernameInput = document.getElementById('username');
    const passwordInput = document.getElementById('password');
    const loginError = document.getElementById('login-error');
    const userMenuBtn = document.getElementById('userMenuBtn');

    function handleLogin() {
        const username = usernameInput.value.trim();
        const password = passwordInput.value.trim();

        if (username && password) {
            // Simple validation (allow any non-empty credentials for now)
            loginOverlay.style.opacity = '0';
            setTimeout(() => {
                loginOverlay.style.display = 'none';
            }, 400);

            // Update User UI
            document.querySelector('.status-bar').textContent = `Welcome, ${username}!`;

            // Update User Button Tooltip
            if (userMenuBtn) userMenuBtn.title = `User: ${username}`;
        } else {
            loginError.textContent = 'Please enter both username and password';
            // Shake animation effect
            const loginCard = document.querySelector('.login-card');
            loginCard.style.transform = 'translateX(5px)';
            setTimeout(() => {
                loginCard.style.transform = 'translateX(-5px)';
                setTimeout(() => {
                    loginCard.style.transform = 'translateY(0)';
                }, 100);
            }, 100);
        }
    }

    if (loginBtn) {
        loginBtn.addEventListener('click', handleLogin);
    }

    // Handle Enter key in password field
    if (passwordInput) {
        passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handleLogin();
            }
        });
    }

    // Password Toggle Logic
    const togglePassword = document.getElementById('togglePassword');
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', () => {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);

            // Toggle icon
            if (type === 'text') {
                togglePassword.textContent = '🫣'; // Open/Peeking eye for visible
            } else {
                togglePassword.textContent = '👁️'; // Normal eye for hidden
            }
        });
    }

    // Focus username on load
    if (usernameInput) {
        setTimeout(() => usernameInput.focus(), 500);
    }

    // User dropdown functionality
    const userDropdown = document.getElementById('userDropdown');

    if (userMenuBtn && userDropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            userDropdown.classList.toggle('show');
        });

        // Close dropdown when clicking outside
        document.addEventListener('click', () => {
            userDropdown.classList.remove('show');
        });

        // Prevent dropdown from closing when clicking inside it
        userDropdown.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        // Dropdown Items Logic
        const dropdownItems = userDropdown.querySelectorAll('.dropdown-item');

        dropdownItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const text = item.textContent.trim();

                // Close dropdown after selection
                userDropdown.classList.remove('show');

                if (text.includes('Logout')) {
                    // Logout Logic
                    document.querySelector('.status-bar').textContent = 'Logging out...';

                    setTimeout(() => {
                        // Reset UI
                        if (usernameInput) usernameInput.value = '';
                        if (passwordInput) passwordInput.value = '';

                        // Clear file selection
                        if (pathInput) pathInput.value = '';
                        window.selectedFiles = null;
                        const tableBody = document.querySelector('tbody');
                        if (tableBody) tableBody.innerHTML = '<!-- Empty state -->';

                        // Show Login Overlay
                        if (loginOverlay) {
                            loginOverlay.style.display = 'flex';
                            setTimeout(() => {
                                loginOverlay.style.opacity = '1';
                            }, 10);
                        }

                        document.querySelector('.status-bar').textContent = 'Ready';
                    }, 500);
                } else {
                    // Other items (Profile, Settings, Help)
                    const actionName = text.replace(/[^a-zA-Z ]/g, "").trim();
                    document.querySelector('.status-bar').textContent = `Clicked: ${actionName}`;
                    alert(`${actionName} - Coming soon!`);
                }
            });
        });
    }

    // Mode tracking
    let currentMode = 'directory'; // default: directory, single-file, search

    // Mode button interaction
    const modeButtons = document.querySelectorAll('.mode-btn');
    const searchInputGroup = document.getElementById('search-input-group');

    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class from all
            modeButtons.forEach(b => b.classList.remove('active'));
            // Add active class to clicked
            btn.classList.add('active');

            // Update current mode
            const btnId = btn.id;
            if (btnId === 'btn-directory-mode') {
                currentMode = 'directory';
                searchInputGroup.style.display = 'none';
            } else if (btnId === 'btn-single-file-mode') {
                currentMode = 'single-file';
                searchInputGroup.style.display = 'none';
            } else if (btnId === 'btn-search-mode') {
                currentMode = 'search';
                searchInputGroup.style.display = 'block';
            }

            // Update status bar
            const modeName = btn.querySelector('span').textContent;
            document.querySelector('.status-bar').textContent = `Switched to ${modeName}`;
        });
    });

    // Navbar Browse button functionality
    const navBrowseBtn = document.querySelectorAll('.tool-btn')[0]; // First button is Browse
    const pathInput = document.querySelector('.path-input');

    if (navBrowseBtn) {
        navBrowseBtn.addEventListener('click', () => {
            // Create file input element
            const fileInput = document.createElement('input');
            fileInput.type = 'file';

            // Configure based on mode
            if (currentMode === 'directory') {
                fileInput.webkitdirectory = true;
                fileInput.multiple = true;
            } else if (currentMode === 'single-file') {
                fileInput.accept = '.xlsx,.xls,.csv';
                fileInput.multiple = false;
            } else if (currentMode === 'search') {
                // For search mode, allow file selection
                fileInput.webkitdirectory = true;
                fileInput.multiple = true;
            }

            // Handle file selection
            fileInput.addEventListener('change', (e) => {
                const files = Array.from(e.target.files);
                if (files.length > 0) {
                    if (currentMode === 'directory') {
                        pathInput.value = files[0].webkitRelativePath.split('/')[0] || 'Selected Folder';
                        document.querySelector('.status-bar').textContent = `${files.length} files selected`;
                    } else {
                        pathInput.value = files[0].name;
                        document.querySelector('.status-bar').textContent = 'File selected';
                    }

                    // Store files for processing
                    window.selectedFiles = files;
                }
            });

            // Trigger file dialog
            fileInput.click();
        });
    }

    // Sidebar Browse button interaction
    const browseBtn = document.querySelector('.browse-btn');

    if (browseBtn) {
        browseBtn.addEventListener('click', () => {
            // Trigger the navbar browse button
            navBrowseBtn.click();
        });
    }

    // Navbar buttons functionality
    const navButtons = document.querySelectorAll('.tool-btn');

    // Find button (index 1) - Duplicate Detection / Search
    if (navButtons[1]) {
        navButtons[1].addEventListener('click', async () => {
            if (!window.selectedFiles || window.selectedFiles.length === 0) {
                document.querySelector('.status-bar').textContent = 'Please select files first (Browse button)';
                return;
            }

            const tableBody = document.querySelector('tbody');
            const circle = document.querySelector('.circular-progress');
            const percentageText = document.querySelector('.percentage');
            const statusText = document.querySelector('.status-text');

            // Check if we're in Search Mode
            if (currentMode === 'search') {
                // Get search term from input field
                const searchInput = document.getElementById('search-input');
                const searchTerm = searchInput.value.trim();

                if (!searchTerm) {
                    document.querySelector('.status-bar').textContent = 'Please enter search text first';
                    return;
                }

                document.querySelector('.status-bar').textContent = `Searching for "${searchTerm}"...`;
                tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">Searching...</td></tr>';

                try {
                    updateProgress(1, 'Starting search...', circle, percentageText, statusText);

                    const searchResults = [];
                    let filesProcessed = 0;
                    let rowsProcessed = 0;
                    const totalFiles = Array.from(window.selectedFiles).filter(f =>
                        f.name.endsWith('.xlsx') || f.name.endsWith('.xls') || f.name.endsWith('.csv')
                    ).length;

                    // Read and search all Excel files
                    for (const file of window.selectedFiles) {
                        if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv')) {
                            const currentProgress = Math.min(10 + (filesProcessed / totalFiles) * 80, 90);
                            updateProgress(currentProgress, `Searching ${file.name}...`, circle, percentageText, statusText);

                            const data = await readExcelFile(file);

                            // Search in this file
                            data.forEach((row, rowIndex) => {
                                if (!row || row.length === 0) return;

                                row.forEach((cellValue, colIndex) => {
                                    if (!cellValue) return;

                                    const cellStr = String(cellValue).toLowerCase();
                                    if (cellStr.includes(searchTerm.toLowerCase())) {
                                        searchResults.push({
                                            fileName: file.name,
                                            filePath: file.webkitRelativePath || file.name,
                                            cellValue: cellValue,
                                            cellLocation: `R${rowIndex + 1}C${colIndex + 1}`,
                                            columnName: `Column ${colIndex + 1}`,
                                            matchingCell: searchTerm,
                                            matchingLocation: 'Search Query',
                                            matchingColumn: '-',
                                            similarity: '100%',
                                            matchingFile: 'User Input',
                                            matchingCellPath: '-'
                                        });
                                    }
                                });
                            });

                            filesProcessed++;
                            rowsProcessed += data.length;
                            await new Promise(resolve => setTimeout(resolve, 50));
                        }
                    }

                    updateProgress(95, 'Preparing results...', circle, percentageText, statusText);
                    await new Promise(resolve => setTimeout(resolve, 100));

                    // Display search results
                    displayDuplicates(searchResults);

                    // Update statistics
                    document.querySelectorAll('.stat-row span')[1].textContent = filesProcessed;
                    document.querySelectorAll('.stat-row span')[3].textContent = rowsProcessed;
                    document.querySelectorAll('.stat-row span')[5].textContent = searchResults.length;

                    updateProgress(100, 'Complete', circle, percentageText, statusText);
                    document.querySelector('.status-bar').textContent = `Found ${searchResults.length} matches for "${searchTerm}"`;

                    setTimeout(() => {
                        updateProgress(0, 'Ready', circle, percentageText, statusText);
                    }, 2000);

                } catch (error) {
                    console.error('Error searching files:', error);
                    tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center;color:red;">Error: ${error.message}</td></tr>`;
                    document.querySelector('.status-bar').textContent = 'Error searching files';
                    updateProgress(0, 'Error', circle, percentageText, statusText);
                }
                return;
            }

            // Normal duplicate detection mode
            document.querySelector('.status-bar').textContent = 'Starting duplicate search...';
            tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">Processing...</td></tr>';

            try {
                const allData = [];
                let filesProcessed = 0;
                let rowsProcessed = 0;
                const totalFiles = Array.from(window.selectedFiles).filter(f =>
                    f.name.endsWith('.xlsx') || f.name.endsWith('.xls') || f.name.endsWith('.csv')
                ).length;

                // Initialize progress
                updateProgress(1, 'Starting...', circle, percentageText, statusText);

                let currentProgress = 1;

                // Read all Excel files
                for (const file of window.selectedFiles) {
                    // Only process Excel files
                    if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls') || file.name.endsWith('.csv')) {
                        // Update progress for file reading
                        currentProgress = Math.min(30 + (filesProcessed / totalFiles) * 40, 70);
                        updateProgress(currentProgress, `Reading ${file.name}...`, circle, percentageText, statusText);

                        const data = await readExcelFile(file);
                        allData.push({
                            fileName: file.name,
                            filePath: file.webkitRelativePath || file.name,
                            data: data
                        });
                        filesProcessed++;
                        rowsProcessed += data.length;

                        // Small delay to show progress
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }
                }

                // Update progress for duplicate finding
                updateProgress(75, 'Finding duplicates...', circle, percentageText, statusText);
                await new Promise(resolve => setTimeout(resolve, 200));

                // Find duplicates
                const duplicates = findDuplicates(allData);

                // Update progress for displaying results
                updateProgress(90, 'Preparing results...', circle, percentageText, statusText);
                await new Promise(resolve => setTimeout(resolve, 200));

                // Display results
                displayDuplicates(duplicates);

                // Update statistics
                document.querySelectorAll('.stat-row span')[1].textContent = filesProcessed;
                document.querySelectorAll('.stat-row span')[3].textContent = rowsProcessed;
                document.querySelectorAll('.stat-row span')[5].textContent = duplicates.length;

                // Complete progress
                updateProgress(100, 'Complete', circle, percentageText, statusText);
                document.querySelector('.status-bar').textContent = `Found ${duplicates.length} duplicates in ${filesProcessed} files`;

                // Reset progress after 2 seconds
                setTimeout(() => {
                    updateProgress(0, 'Ready', circle, percentageText, statusText);
                }, 2000);

            } catch (error) {
                console.error('Error processing files:', error);
                tableBody.innerHTML = `<tr><td colspan="11" style="text-align:center;color:red;">Error: ${error.message}</td></tr>`;
                document.querySelector('.status-bar').textContent = 'Error processing files';
                updateProgress(0, 'Error', circle, percentageText, statusText);
            }
        });
    }

    // Function to update progress
    function updateProgress(percentage, status, circle, percentageText, statusText) {
        const degrees = percentage * 3.6;
        percentageText.textContent = `${Math.round(percentage)}%`;
        statusText.textContent = status;

        // Update circular progress gradient
        if (percentage === 0) {
            circle.style.background = 'conic-gradient(#e0e0e0 0deg, #e0e0e0 360deg)';
        } else {
            circle.style.background = `conic-gradient(#4caf50 ${degrees}deg, #e0e0e0 ${degrees}deg)`;
        }
    }

    // Function to read Excel file
    async function readExcelFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = (e) => {
                try {
                    const data = new Uint8Array(e.target.result);
                    const workbook = XLSX.read(data, { type: 'array' });

                    // Get first sheet
                    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                    const jsonData = XLSX.utils.sheet_to_json(firstSheet, { header: 1 });

                    resolve(jsonData);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = () => reject(new Error('Failed to read file'));
            reader.readAsArrayBuffer(file);
        });
    }

    // Function to find duplicates
    function findDuplicates(allData) {
        const duplicates = [];
        const seenValues = new Map();

        allData.forEach(fileData => {
            fileData.data.forEach((row, rowIndex) => {
                if (!row || row.length === 0) return;

                row.forEach((cellValue, colIndex) => {
                    if (!cellValue || cellValue === '') return;

                    const cellKey = String(cellValue).toLowerCase().trim();

                    if (seenValues.has(cellKey)) {
                        // Found duplicate
                        const original = seenValues.get(cellKey);
                        duplicates.push({
                            fileName: fileData.fileName,
                            filePath: fileData.filePath,
                            cellValue: cellValue,
                            cellLocation: `R${rowIndex + 1}C${colIndex + 1}`,
                            columnName: `Column ${colIndex + 1}`,
                            matchingCell: original.cellValue,
                            matchingLocation: original.cellLocation,
                            matchingColumn: original.columnName,
                            similarity: '100%',
                            matchingFile: original.fileName,
                            matchingCellPath: `${original.fileName}:${original.cellLocation}`
                        });
                    } else {
                        seenValues.set(cellKey, {
                            fileName: fileData.fileName,
                            cellValue: cellValue,
                            cellLocation: `R${rowIndex + 1}C${colIndex + 1}`,
                            columnName: `Column ${colIndex + 1}`
                        });
                    }
                });
            });
        });

        return duplicates;
    }

    // Function to display duplicates
    function displayDuplicates(duplicates) {
        const tableBody = document.querySelector('tbody');

        if (duplicates.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="11" style="text-align:center;">No duplicates found</td></tr>';
            return;
        }

        tableBody.innerHTML = duplicates.map(dup => `
            <tr>
                <td>${dup.fileName}</td>
                <td>${dup.filePath}</td>
                <td>${dup.cellValue}</td>
                <td>${dup.cellLocation}</td>
                <td>${dup.columnName}</td>
                <td>${dup.matchingCell}</td>
                <td>${dup.matchingLocation}</td>
                <td>${dup.matchingColumn}</td>
                <td>${dup.similarity}</td>
                <td>${dup.matchingFile}</td>
                <td>${dup.matchingCellPath}</td>
            </tr>
        `).join('');
    }

    // Stop button (index 2)
    if (navButtons[2]) {
        navButtons[2].addEventListener('click', () => {
            document.querySelector('.status-bar').textContent = 'Operation stopped';
            // TODO: Implement stop logic
        });
    }

    // Setting button (index 3)
    if (navButtons[3]) {
        navButtons[3].addEventListener('click', () => {
            alert('Settings menu - Coming soon!');
        });
    }

    // Export button (index 4)
    if (navButtons[4]) {
        navButtons[4].addEventListener('click', () => {
            document.querySelector('.status-bar').textContent = 'Export functionality - Coming soon';
        });
    }

    // Log Filter button (index 5)
    if (navButtons[5]) {
        navButtons[5].addEventListener('click', () => {
            document.querySelector('.status-bar').textContent = 'Log filter applied';
        });
    }

    // Delete button (index 6)
    if (navButtons[6]) {
        navButtons[6].addEventListener('click', () => {
            const tableBody = document.querySelector('tbody');
            tableBody.innerHTML = '<!-- Empty state -->';
            document.querySelector('.status-bar').textContent = 'Results cleared';
        });
    }

    // Clear button (index 7)
    if (navButtons[7]) {
        navButtons[7].addEventListener('click', () => {
            pathInput.value = '';
            window.selectedFiles = null;
            const tableBody = document.querySelector('tbody');
            tableBody.innerHTML = '<!-- Empty state -->';
            document.querySelector('.status-bar').textContent = 'All data cleared';
        });
    }

    // Tab switching
    const tabBtns = document.querySelectorAll('.tab-btn');

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Simulate progress
    let progress = 0;
    const circle = document.querySelector('.circular-progress');
    const percentageText = document.querySelector('.percentage');
    const statusText = document.querySelector('.status-text');

});
