"""
MCP server exposing mp_query as a tool callable by Claude (or any MCP client).

Run with:
    python -m mp_query.mcp_server

Or configure in Claude Desktop / Claude Code:
    {
      "mcpServers": {
        "mp-query": {
          "command": "python",
          "args": ["-m", "mp_query.mcp_server"],
          "env": {"MP_API_KEY": "<your-key>"}
        }
      }
    }
"""

from mcp.server.fastmcp import FastMCP

from .core import mp_query as _mp_query

mcp = FastMCP(
    "mp-query",
    instructions=(
        "Deterministic retrieval tool for the Materials Project database. "
        "Use this instead of writing raw mp-api code to avoid field naming errors, "
        "range syntax mistakes, composition-filter confusion, and silent truncation."
    ),
)


@mcp.tool(
    description=(
        "Query the Materials Project database with correct, deterministic parameters. "
        "Handles the real API quirks: field naming (nelements not num_elements, "
        "nsites not num_sites), range syntax (tuple not separate min/max params), "
        "composition semantics (chemsys vs contains_elements vs formula), "
        "stability ambiguity (on_hull vs metastable thresholds), deprecated entries, "
        "and full pagination. Returns count, material IDs, and a full audit log."
    )
)
def mp_query(
    chemsys: str | None = None,
    contains_elements: list[str] | None = None,
    formula: str | None = None,
    band_gap_min: float | None = None,
    band_gap_max: float | None = None,
    density_min: float | None = None,
    density_max: float | None = None,
    stability: str = "any",
    crystal_system: str | None = None,
    exclude_deprecated: bool = True,
    num_elements_min: int | None = None,
    num_elements_max: int | None = None,
    num_sites_min: int | None = None,
    num_sites_max: int | None = None,
    formation_energy_min: float | None = None,
    formation_energy_max: float | None = None,
    e_above_hull_min: float | None = None,
    e_above_hull_max: float | None = None,
) -> dict:
    """
    Parameters
    ----------
    chemsys : e.g. "Li-Fe-O". Matches ONLY materials with exactly these elements.
    contains_elements : e.g. ["Li", "Fe", "O"]. Must contain AT LEAST these elements.
    formula : e.g. "Fe2O3". Exact stoichiometry, any crystal structure.
    band_gap_min / band_gap_max : Band gap range in eV.
    density_min / density_max : Density range in g/cm³.
    stability : "on_hull" (is_stable=True), "metastable_0.05" (e_above_hull<0.05), or "any".
    crystal_system : triclinic | monoclinic | orthorhombic | tetragonal | trigonal | hexagonal | cubic
    exclude_deprecated : True (default) excludes deprecated MP entries.
    num_elements_min / num_elements_max : Range for number of distinct elements.
    num_sites_min / num_sites_max : Range for number of atoms in unit cell.
    formation_energy_min / formation_energy_max : Formation energy per atom range in eV/atom.
    e_above_hull_min / e_above_hull_max : Custom hull distance range (requires stability='any').
    """
    return _mp_query(
        chemsys=chemsys,
        contains_elements=contains_elements,
        formula=formula,
        band_gap_min=band_gap_min,
        band_gap_max=band_gap_max,
        density_min=density_min,
        density_max=density_max,
        stability=stability,
        crystal_system=crystal_system,
        exclude_deprecated=exclude_deprecated,
        num_elements_min=num_elements_min,
        num_elements_max=num_elements_max,
        num_sites_min=num_sites_min,
        num_sites_max=num_sites_max,
        formation_energy_min=formation_energy_min,
        formation_energy_max=formation_energy_max,
        e_above_hull_min=e_above_hull_min,
        e_above_hull_max=e_above_hull_max,
    )


if __name__ == "__main__":
    mcp.run()
