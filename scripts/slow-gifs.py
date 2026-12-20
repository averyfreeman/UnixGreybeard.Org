#!/usr/bin/env python3
"""Losslessly scale GIF89a Graphic Control Extension frame delays."""

from __future__ import annotations

import argparse
import pathlib
import struct


def scale_gif_delays(
    path: pathlib.Path, factor: float
) -> tuple[int, tuple[int, int], tuple[int, int]]:
    data = bytearray(path.read_bytes())
    if data[:6] not in (b"GIF87a", b"GIF89a"):
        raise ValueError(f"{path} is not a valid GIF")

    i = 13
    if data[10] & 0x80:
        i += 3 * (1 << ((data[10] & 7) + 1))

    before: list[int] = []
    after: list[int] = []

    while i < len(data):
        block = data[i]
        if block == 0x21:  # Extension
            label = data[i + 1]
            if label == 0xF9 and data[i + 2] == 4:
                old_delay = struct.unpack_from("<H", data, i + 4)[0]
                new_delay = max(2, min(65535, round(old_delay * factor)))
                struct.pack_into("<H", data, i + 4, new_delay)
                before.append(old_delay)
                after.append(new_delay)
            i += 2
            while i < len(data) and data[i] != 0:
                i += data[i] + 1
            i += 1
        elif block == 0x2C:  # Image Descriptor
            packed = data[i + 9]
            i += 10
            if packed & 0x80:
                i += 3 * (1 << ((packed & 7) + 1))
            i += 1  # LZW minimum code size
            while i < len(data) and data[i] != 0:
                i += data[i] + 1
            i += 1
        elif block == 0x3B:  # Trailer
            break
        else:
            break

    path.write_bytes(data)
    return len(before), (min(before), max(before)), (min(after), max(after))


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Scale GIF frame delays losslessly."
    )
    parser.add_argument(
        "--factor",
        type=float,
        default=1 / 0.85,
        help="Delay multiplier (default: 1/0.85 ≈ 1.1765 for ~15%% slower FPS)",
    )
    parser.add_argument("files", nargs="+", type=pathlib.Path)
    args = parser.parse_args()

    for path in args.files:
        frames, old_range, new_range = scale_gif_delays(path, args.factor)
        print(
            f"{path.name}: {frames} frames, {old_range[0]}-{old_range[1]}cs -> {new_range[0]}-{new_range[1]}cs"
        )


if __name__ == "__main__":
    main()
