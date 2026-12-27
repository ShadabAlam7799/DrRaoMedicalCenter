"""Non-mutating tests for a running container. No external API calls."""

import re

import httpx


def check():
    with httpx.Client(base_url="http://127.0.0.1:8000", timeout=15, trust_env=False) as c:
        assert c.get("/api/health").raise_for_status().json()["status"] == "ok"
        home = c.get("/").raise_for_status().text
        paths = re.findall(r'"(/assets/[^"]+)"', home)
        assert len(paths) >= 2
        for path in paths:
            assert c.get(path).is_success
        cfg = c.get("/api/config").raise_for_status().json()
        assert len(cfg["markets"]) == 6 and len(cfg["brands"]) == 3
        for key in cfg["brands"]:
            assert c.get("/" + key).text == home
        stats = c.get("/api/report").raise_for_status().json()
        assert "Unique enquiries" in stats["parts"]["Outcomes"]
        for ext, prefix in [("xlsx", b"PK"), ("pdf", b"%PDF")]:
            assert c.get("/api/report?fmt=" + ext).content.startswith(prefix)
        assert c.get("/api/enquiries", headers={"X-Demo-Role": "marketing"}).status_code == 403
        print(
            "PASS: UI assets, database, three sites, aggregate report, PDF, Excel and marketing restriction."
        )
        print(
            "Model configuration:",
            cfg["llm"]["provider"],
            "configured" if cfg["llm"]["configured"] else "offline fallback",
        )


if __name__ == "__main__":
    check()
