"""
source_analytics.py
--------------------
Deterministic domain classification + breakdown for the Source Analytics
panel (Feature 4). No model call — pure string matching against a known
domain list plus TLD heuristics.

Categories: Academic, Government, Organization, Other.
"""

_ACADEMIC_DOMAINS = {
    "nature.com",
    "sciencedirect.com",
    "springer.com",
    "springernature.com",
    "ncbi.nlm.nih.gov",
    "pubmed.ncbi.nlm.nih.gov",
    "pmc.ncbi.nlm.nih.gov",
    "ieee.org",
    "acm.org",
    "arxiv.org",
    "jstor.org",
    "researchgate.net",
    "sciencemag.org",
    "cell.com",
    "thelancet.com",
    "nejm.org",
    "bmj.com",
    "frontiersin.org",
    "mdpi.com",
    "wiley.com",
    "tandfonline.com",
    "ahajournals.org",
    "pnas.org",
}

_ORGANIZATION_DOMAINS = {
    "who.int",
    "un.org",
    "unicef.org",
    "redcross.org",
    "unesco.org",
    "worldbank.org",
    "imf.org",
    "oecd.org",
    "mayoclinic.org",
    "clevelandclinic.org",
    "redcross.org.uk",
}


def classify_domain(domain: str) -> str:
    """
    Classify a bare domain (e.g. 'who.int', 'nature.com') into one of:
    'Academic', 'Government', 'Organization', 'Other'.
    """
    domain = (domain or "").lower().strip()
    if not domain:
        return "Other"

    if domain in _ACADEMIC_DOMAINS or domain.endswith(".edu") or ".ac." in domain:
        return "Academic"

    if domain.endswith(".gov") or domain.endswith(".gov.uk") or domain.endswith(".mil"):
        return "Government"

    if domain in _ORGANIZATION_DOMAINS or domain.endswith(".org"):
        return "Organization"

    return "Other"


def compute_source_analytics(sources: list[dict]) -> dict:
    """
    Build the Source Analytics breakdown for a flat list of SourceRecord dicts.

    Args:
        sources: list of dicts with at least a "domain" key.

    Returns:
        dict with total_sources, unique_domains, academic_sources,
        government_sources, organization_sources, other_sources.
    """
    domains = [s.get("domain", "") for s in sources]
    unique_domains = {d for d in domains if d}

    counts = {"Academic": 0, "Government": 0, "Organization": 0, "Other": 0}
    for domain in domains:
        counts[classify_domain(domain)] += 1

    return {
        "total_sources": len(sources),
        "unique_domains": len(unique_domains),
        "academic_sources": counts["Academic"],
        "government_sources": counts["Government"],
        "organization_sources": counts["Organization"],
        "other_sources": counts["Other"],
    }
