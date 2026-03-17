from playwright.sync_api import sync_playwright
from playwright_stealth import stealth_sync
import time
import json

def collect_real_estate_data(url, max_pages=5):
    """
    Collect real estate data using Playwright with enhanced stealth mode to avoid captcha blocking
    """
    properties = []

    with sync_playwright() as p:
        # Launch browser with stealth configuration
        browser = p.chromium.launch(headless=False, args=[
            '--disable-blink-features=AutomationControlled',
            '--disable-dev-shm-usage',
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-web-security',
            '--disable-features=IsolateOrigins,site-per-process'
        ])
        
        # Create a context with specific viewport and user agent
        context = browser.new_context(
            viewport={'width': 1920, 'height': 1080},
            user_agent='Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        )
        
        page = context.new_page()
        
        # Apply stealth mode
        stealth_sync(page)

        try:
            print(f"Navigating to {url}")
            page.goto(url, wait_until='networkidle')
            
            # Add random mouse movements to appear more human-like
            page.mouse.move(100, 100)
            page.mouse.move(200, 200)
            time.sleep(1)

            for page_num in range(max_pages):
                print(f"Collecting data from page {page_num + 1}")
                
                # Wait for property elements to load
                try:
                    page.wait_for_selector('.property-card, .listing-item, [data-property]', timeout=10000)
                except:
                    print("No property elements found on page")
                    break

                # Extract property data (this would need to be customized based on the actual website structure)
                property_elements = page.query_selector_all('.property-card, .listing-item, [data-property]')

                for element in property_elements:
                    try:
                        property_data = extract_property_data(element, page)
                        if property_data:
                            properties.append(property_data)
                    except Exception as e:
                        print(f"Error extracting property data: {e}")
                        continue

                # Try to go to next page
                try:
                    next_button = page.query_selector('.next-page, .pagination-next, [aria-label="Next page"]')
                    if next_button and next_button.is_visible():
                        # Scroll to next button
                        next_button.scroll_into_view_if_needed()
                        time.sleep(0.5)
                        next_button.click()
                        time.sleep(2)  # Wait for page to load
                        page.wait_for_load_state('networkidle')
                    else:
                        break
                except Exception as e:
                    print(f"Error navigating to next page: {e}")
                    break

        except Exception as e:
            print(f"Error during data collection: {e}")

        finally:
            context.close()
            browser.close()

    return properties

def extract_property_data(element, page):
    """
    Extract property information from a property element
    This function needs to be customized based on the actual website structure
    """
    try:
        # Example selectors - these would need to be adjusted for the actual site
        title = element.query_selector('.property-title, .listing-title, h3, h4')
        price = element.query_selector('.property-price, .listing-price, .price')
        location = element.query_selector('.property-location, .listing-location, .location')
        bedrooms = element.query_selector('.bedrooms, [data-bedrooms]')
        bathrooms = element.query_selector('.bathrooms, [data-bathrooms]')
        area = element.query_selector('.area, .sqft, [data-area]')
        
        # Get property URL
        url = None
        link = element.query_selector('a')
        if link:
            url = link.get_attribute('href')
            # Convert relative URLs to absolute
            if url and not url.startswith('http'):
                url = page.url + url if url.startswith('/') else page.url + '/' + url

        return {
            'title': title.text_content().strip() if title else None,
            'price': price.text_content().strip() if price else None,
            'location': location.text_content().strip() if location else None,
            'bedrooms': bedrooms.text_content().strip() if bedrooms else None,
            'bathrooms': bathrooms.text_content().strip() if bathrooms else None,
            'area': area.text_content().strip() if area else None,
            'url': url
        }
    except Exception as e:
        print(f"Error extracting data from element: {e}")
        return None

def save_to_json(data, filename='real_estate_data.json'):
    """
    Save collected data to JSON file
    """
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
    print(f"Data saved to {filename}")

if __name__ == "__main__":
    # Example usage - Replace with actual URL
    target_url = "https://www.zillow.com/homes/for_sale/"  # Example URL
    
    print("Starting real estate data collection with stealth mode...")
    data = collect_real_estate_data(target_url, max_pages=3)
    
    if data:
        save_to_json(data)
        print(f"Successfully collected {len(data)} properties")
    else:
        print("No data collected")