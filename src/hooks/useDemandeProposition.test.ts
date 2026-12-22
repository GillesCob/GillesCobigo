import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useDemandeProposition } from "./useDemandeProposition";

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
  window.sessionStorage.clear();
});

describe("useDemandeProposition en ligne", () => {
  it("demande le jeton a l'arrivee puis l'utilise au clic", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ token: "t1" }) });
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("location", { hostname: "www.gillescobigo.com", protocol: "https:" });
    const { result } = renderHook(() => useDemandeProposition("?club=c&nom=Club"));
    expect(fetchMock).toHaveBeenCalledTimes(1);
    act(() => result.current.soumettre({ preventDefault: () => {} } as never));
    await act(() => vi.advanceTimersByTimeAsync(4000));
    await waitFor(() => expect(result.current.etat).toBe("envoye"));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(JSON.parse((fetchMock.mock.calls[1] as [string, RequestInit])[1].body as string).ts).toBe("t1");
  });
});
