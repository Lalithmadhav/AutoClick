const puppeteer = require('puppeteer');
// NOTE: Removed promisify(setTimeout) as fixed waits are eliminated

// --- Configuration ---

// <<< IMPORTANT: Replace this path with the ABSOLUTE path to your Brave executable >>>
// Windows Example: 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe'
// macOS Example: '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser'
const BRAVE_PATH = 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe'; 

const IS_HEADLESS = false; // Still running visible
const AD_DISMISS_SELECTOR = '#dismiss-button'; 
const APPLY_BUTTON_SELECTOR = '.apply-button'; 
const TARGET_URL = 'https://jobsaddafreshers.com/smfg-walkin-drive-2025-off-campus-apply-now/';

// Maximum wait for the page to load initial content
const INITIAL_LOAD_TIMEOUT = 15000; // 15 seconds
// Maximum wait for the ad dismiss button
const AD_DISMISS_TIMEOUT = 5000; // 5 seconds
// Maximum wait for the final navigation after clicks
const FINAL_NAVIGATION_TIMEOUT = 15000; // 15 seconds
// ---------------------

async function clickApplyThenDismissAdInBraveFast() {
    let browser;
    try {
        // 1. Launch the Brave Browser (Fastest launch settings)
        console.log('Launching Brave Browser...');
        browser = await puppeteer.launch({
            headless: IS_HEADLESS,
            executablePath: BRAVE_PATH,
            // Removed slowMo for maximum speed
        });

        const page = await browser.newPage();
        
        // Optimize navigation: wait only for 'domcontentloaded' (faster than 'networkidle0')
        console.log(`Navigating to: ${TARGET_URL}`);
        await page.goto(TARGET_URL, {
            waitUntil: 'domcontentloaded', 
            timeout: INITIAL_LOAD_TIMEOUT
        });

        // 2. Click the main "Apply Now" button
        console.log(`Attempting to click apply button: ${APPLY_BUTTON_SELECTOR}`);
        
        // page.click() automatically waits for the selector to appear and be clickable
        await page.click(APPLY_BUTTON_SELECTOR, { timeout: INITIAL_LOAD_TIMEOUT });
        
        console.log('✅ Main "Apply Now" button clicked. Checking for post-click ad...');

        // 3. CHECK FOR AND DISMISS POST-CLICK AD
        console.log(`Checking for AD dismiss button: ${AD_DISMISS_SELECTOR}`);

        try {
            // Wait ONLY for the ad's dismiss button for a brief period
            await page.waitForSelector(AD_DISMISS_SELECTOR, { 
                timeout: AD_DISMISS_TIMEOUT, 
                visible: true 
            });
            
            // If the selector is found, click it immediately
            await page.click(AD_DISMISS_SELECTOR);
            console.log('✅ Post-click Ad dismissed successfully!');
            
        } catch (adError) {
            // Ad did not appear (or timed out). Proceed anyway.
            console.log('⚠️ Post-click Ad dismiss button not found. Assuming no ad or proceeding with navigation.');
        }

        // 4. Wait for the page to finish navigating to the final application link
        console.log('Waiting for final navigation...');
        await page.waitForNavigation({ 
            waitUntil: 'domcontentloaded', 
            timeout: FINAL_NAVIGATION_TIMEOUT 
        });

        console.log(`✅ Final URL reached: ${page.url()}`);
        
        // 5. Keep the script running and the browser open (using a long pause)
        console.log('Browser remains open. Press Ctrl+C to close the script.');
        // Set a very long wait time to keep the Node.js process alive
        await new Promise(resolve => setTimeout(resolve, 3600000)); 

    } catch (error) {
        console.error(`❌ Critical error during automation: ${error.message}`);
        console.log('The script failed due to a timeout or another issue.');
    } 
}

// --- Script Execution ---
clickApplyThenDismissAdInBraveFast();