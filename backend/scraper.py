import requests
from bs4 import BeautifulSoup


def scrape_wikipedia(url: str) -> str:
    print("SCRAPER FUNCTION CALLED")  # DEBUG LINE

    headers = {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    }

    response = requests.get(url, headers=headers)
    print("STATUS CODE:", response.status_code)  # DEBUG LINE

    soup = BeautifulSoup(response.text, "html.parser")
    paragraphs = soup.find_all("p")

    content = ""
    for p in paragraphs:
        text = p.get_text().strip()
        if len(text) > 50:
            content += text + " "

    print("CONTENT LENGTH:", len(content))  # DEBUG LINE
    return content
