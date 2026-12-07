"""Shared helpers for the pipeline scripts (stdlib only)."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECTS = ROOT / "projects"
BRAND = ROOT / "public" / "brand"

# Allowed component names (keep in sync with src/components/*/index.tsx)
SCENES = {
    "IconFlow", "IconStat", "Meltdown", "AdStrike", "IconGrid",
    "BigNumber", "KineticTitle", "Versus", "BarChart", "ListScene",
    "ProductShowcase", "QuoteCard", "ChapterCard", "LogoSting",
    "ChatMock", "FlowDiagram", "BigQuestion",
    "DecisionCard", "SortingPipeline", "Blockers", "GrowthCurve", "ReleaseRace",
    "Outgrow", "PredictionCard", "Trajectory", "Gauge", "IntervalTimeline", "Crowd", "Verdict", "RankSwap", "Hub", "LaggardRace", "PhoneNotification", "EventTimeline", "MoneyFlow", "Balance", "SearchBar", "PriceTag", "CalendarDate", "WorldMap", "LayerStack", "BeforeAfter", "Newspaper", "Battery", "Terminal", "Acquisition", "SocialPost", "VoyagerFlight", "MoonDayNight", "CraterReactor", "SunlightFalloff", "ReactorPowers", "PoleRace", "LunarRules", "LunarLanding", "TwoBases", "RocketLaunch", "ReactorFall", "Fallout", "OneInAHundredThousand", "WeighIt", "RiskEquation", "VoyagerPair", "SolarSystemExit", "RTGDiagram", "FirmwareUpload", "SignalPing", "Hero", "PhotoStack", "Callouts", "ZoomLens", "ScreenClip", "Lineup", "DocumentHighlight", "LockedGrid", "SignalBars", "PortPlug", "Thermometer", "LookAlike", "SiteWall", "SiteBuild", "ImageWipe", "Spreadsheet",
    "CountryMap", "CloudCrash", "DataCenters", "RecordingGlasses", "Rename", "Interview", "Dodge", "Cluster", "Deal",
    "PriceDrop", "CallLog", "LeakPipe", "NeedleGrid", "Myth", "MemoryWall", "GameTitle", "TvApps", "StretchBar", "Tombstone", "AlarmClock", "SleepPhases",
    "SunBake", "NoAirCooling", "RadiatorPanel", "PitchRadiator", "CarAnalogy", "PermitOrbit", "BoxToSwarm", "BoxBurstSwarm", "SatelliteShell", "BoosterLanding", "BoosterReturn", "LaunchCadence", "OrbitPass", "LatencyRace", "FiberVsVacuum",
    "OrgChart",
    "CroppedPhoto", "CarGlitch", "RefsToScene", "BurningCash",
    "BoxOnRocket", "DroneShow", "SatCount", "ProvenTech", "PlantTimer", "PanelFactory", "FarPlant", "SolarOrbit", "NoNeighbours", "ThrowawayRockets", "ShuttleGap", "LaunchCalendar", "LaunchTally", "NoPitStop", "SwapOut", "Deorbit", "JunkOrbit", "ServiceArm", "ModularLink",
    "ThreadZoom", "ReelDuo", "WindowStack", "AutoBadges",
}
OVERLAYS = {
    "HookTitle", "GuestCard", "KeywordPop", "LowerThird", "StatBadge", "ProductCard",
    "ListOverlay", "Sticker", "ProgressBar", "CTA", "Explainer", "IconPop",
    # 2026 on-face overlays
    "IconBurst", "NewsTicker", "QuoteBubble", "MeterBar", "Pointer",
}
# split-screen overlays: drawn on the seam between the two halves
SPLIT_OVERLAYS = {"VsSeam", "SeamTicker", "NameTags", "SeamBadge"}
OVERLAYS |= SPLIT_OVERLAYS
TRANSITIONS = {"cut", "whip", "zoom", "flash", "slide", "box", "iris", "dip", "dots", "squares"}
TONES = {"paper", "primary", "dark", "secondary"}

# ideas the editing runs added to the library (scripts/grow_library.py): src/components/grown/ideas.json
GROWN = []
_ideas = ROOT / "src" / "components" / "grown" / "ideas.json"
if _ideas.exists():
    import json as _json
    GROWN = _json.loads(_ideas.read_text() or "[]")
    SCENES |= {i["name"] for i in GROWN if i["kind"] == "scene"}
    OVERLAYS |= {i["name"] for i in GROWN if i["kind"] != "scene"}
    SPLIT_OVERLAYS |= {i["name"] for i in GROWN if i["kind"] == "split"}
BACKDROPS = {"classic", "circuit", "icons", "grid", "dots", "rays", "rings", "collage", "shapes", "split", "tape", "dotfield", "iconfield", "poster"}

# Platform UI insets, mirrored from src/lib/safe.tsx (1080x1920)
SHORT_SAFE = {
    "tiktok": dict(top=160, bottom=480, left=60, right=150),
    "reels": dict(top=220, bottom=420, left=60, right=140),
    "shorts": dict(top=180, bottom=400, left=60, right=150),
    "all": dict(top=220, bottom=480, left=60, right=150),
}


# Output formats: (width, height). Everything except "long" is a social clip (punchy rhythm, captions on, no-cover face logic).
FORMATS = {"short": (1080, 1920), "portrait": (1080, 1350), "square": (1080, 1080), "long": (1920, 1080)}
FORMAT_HELP = "short = 9:16 (TikTok, Reels, Shorts; default) · portrait = 4:5 feed · square = 1:1 · long = 16:9 (YouTube, talks, courses)"


def is_social(fmt: str) -> bool:
    """Short-form social clip layout (9:16, 4:5, 1:1) rather than 16:9 long form."""
    return fmt != "long"


def project_dir(name_or_path: str) -> Path:
    p = Path(name_or_path)
    if p.exists() and p.is_dir():
        return p.resolve()
    return PROJECTS / name_or_path


def load_json(path: Path):
    with open(path, encoding="utf-8") as f:
        return json.load(f)


def save_json(path: Path, data) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")


def load_theme() -> dict:
    """The active theme (src/theme/active.json): language, brand name, outro … written by scripts/apply_brand.py."""
    p = ROOT / "src" / "theme" / "active.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def load_env() -> None:
    """Minimal .env loader (KEY=VALUE lines) so we don't need python-dotenv."""
    env = ROOT / ".env"
    if not env.exists():
        return
    for line in env.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def need(tool: str) -> None:
    if not shutil.which(tool):
        sys.exit(f"error: '{tool}' not found on PATH (see README → Setup)")


def ffprobe(path: Path) -> dict:
    need("ffprobe")
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-print_format", "json", "-show_format", "-show_streams", str(path)],
        check=True, capture_output=True, text=True,
    ).stdout
    info = json.loads(out)
    v = next((s for s in info["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
    fps = None
    if v and v.get("avg_frame_rate", "0/0") != "0/0":
        n, d = v["avg_frame_rate"].split("/")
        fps = round(float(n) / float(d), 3) if float(d) else None
    rotation = 0
    if v:
        for sd in v.get("side_data_list", []) or []:
            if "rotation" in sd:
                rotation = int(sd["rotation"])
        rotation = int(v.get("tags", {}).get("rotate", rotation))
    w, h = (v["width"], v["height"]) if v else (None, None)
    if abs(rotation) in (90, 270) and w and h:
        w, h = h, w
    return {
        "duration": float(info["format"]["duration"]),
        "width": w,
        "height": h,
        "fps": fps,
        "vcodec": v and v.get("codec_name"),
        "variable_fps": bool(v and v.get("r_frame_rate") != v.get("avg_frame_rate")),
        "has_audio": a is not None,
    }


def fmt_t(s: float) -> str:
    m, sec = divmod(max(0.0, s), 60)
    return f"{int(m):02d}:{sec:05.2f}"
