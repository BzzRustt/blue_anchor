"""Render silent, fictional ScanMe walkthrough clips with Pillow and imageio-ffmpeg."""

import math
import subprocess
from io import BytesIO
from pathlib import Path

from imageio_ffmpeg import get_ffmpeg_exe
from PIL import Image, ImageDraw, ImageEnhance, ImageFont, ImageOps


ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/homepage-preview-assets'
ART = ROOT / 'outputs/scanme-commercial/source/assets'
SIZE = (440, 720)
FPS = 24
FRAMES = 108
CREAM = '#f5f5ef'
PINE = '#173f32'
TEXT = '#17271f'
MUTED = '#53675b'
LINE = '#dce2da'
LIME = '#e0edae'


def font(size, bold=False):
    return ImageFont.truetype(ART / ('Geist-Bold.ttf' if bold else 'Geist-Regular.ttf'), size)


def label(draw, xy, value, size=18, bold=False, color=TEXT):
    draw.text(xy, value, fill=color, font=font(size, bold))


def box(draw, bounds, fill='white', outline=LINE, radius=14):
    draw.rounded_rectangle(bounds, radius=radius, fill=fill, outline=outline, width=1)


def button(draw, y, title, green=True):
    box(draw, (24, y, 416, y + 51), PINE if green else 'white', PINE if green else LINE)
    label(draw, (42, y + 13), title, 19, True, 'white' if green else TEXT)


def header(title, section):
    image = Image.new('RGB', SIZE, CREAM)
    draw = ImageDraw.Draw(image)
    draw.rectangle((0, 0, 440, 59), fill=PINE)
    label(draw, (24, 12), 'scanme.', 26, True, 'white')
    label(draw, (24, 78), section.upper(), 13, True, MUTED)
    label(draw, (24, 105), title, 34, True)
    return image, draw


def field(draw, y, title, value):
    label(draw, (24, y), title, 15, True)
    box(draw, (24, y + 27, 416, y + 74))
    label(draw, (38, y + 38), value, 17, False, MUTED)


def create(complete):
    image, draw = header('New event', 'Events')
    field(draw, 176, 'Event name', 'London Founders Connect' if complete else 'Name your event')
    field(draw, 274, 'Venue', 'The Glasshouse, London')
    field(draw, 372, 'Introduction prompt', 'Who are you hoping to meet?')
    button(draw, 487, 'Create event draft' if complete else 'Set up your event')
    return image


def badges(complete):
    image, draw = header('Numbered badges', 'London Founders Connect')
    if complete:
        box(draw, (24, 180, 416, 367), 'white')
        label(draw, (45, 201), 'LONDON FOUNDERS CONNECT', 13, True, MUTED)
        label(draw, (45, 240), 'Amara Okafor', 27, True)
        label(draw, (45, 286), 'F-024', 35, True, PINE)
        qr = Image.open(ART / 'qr/amara.png').convert('RGB').resize((92, 92), Image.Resampling.NEAREST)
        image.paste(qr, (295, 241))
        button(draw, 395, 'Preview print sheet')
    else:
        for y, name, tag in [(180, 'Amara Okafor', 'F-024'), (263, 'Daniel Reed', 'D-025'), (346, 'Maya Patel', 'I-026')]:
            box(draw, (24, y, 416, y + 66))
            label(draw, (42, y + 18), name, 19, True)
            label(draw, (331, y + 19), tag, 15, True, MUTED)
        button(draw, 447, 'Prepare badges')
    return image


def directory(complete):
    asset = OUT / ('event-profile.webp' if complete else 'event-directory.webp')
    return ImageOps.fit(Image.open(asset).convert('RGB'), SIZE, centering=(.5, 0))


def profile(complete):
    image, draw = header('Your details', 'Profile')
    portrait = ImageOps.fit(Image.open(OUT / 'portrait.webp').convert('RGB'), (76, 76), centering=(.5, .12))
    mask = Image.new('L', (76, 76))
    ImageDraw.Draw(mask).ellipse((0, 0, 75, 75), fill=255)
    image.paste(portrait, (24, 167), mask)
    label(draw, (116, 180), 'Amara Okafor', 23, True)
    label(draw, (116, 213), 'Founder, Nexa Studio', 17, False, MUTED)
    field(draw, 276, 'What I do', 'I build tools for independent businesses.')
    field(draw, 374, 'Who I want to meet', 'Product designers' if complete else 'Add a short note')
    button(draw, 487, 'Save profile')
    return image


def mode(complete):
    image, draw = header('Choose a Mode', 'Your QR')
    for y, title, explanation, selected in [
        (175, 'Basic', 'A short note or rating', not complete),
        (275, 'Networking', 'A profile and a private introduction', complete),
        (375, 'Portfolio', 'Projects and a way to get in touch', False),
    ]:
        box(draw, (24, y, 416, y + 82), LIME if selected else 'white')
        label(draw, (43, y + 13), title, 20, True)
        label(draw, (43, y + 45), explanation, 16, False, MUTED)
        if selected:
            label(draw, (366, y + 14), 'LIVE', 13, True, PINE)
    button(draw, 485, 'Preview Networking Mode')
    return image


def share(complete):
    if complete:
        image, draw = header('Amara Okafor', 'Visitor view · Networking')
        label(draw, (24, 159), 'Founder, Nexa Studio', 20, False, MUTED)
        field(draw, 222, 'Looking to meet', 'Product designers')
        field(draw, 333, 'Your introduction', 'I’d love to hear about your work.')
        button(draw, 449, 'Send introduction')
        return image
    image, draw = header('Your ScanMe QR', 'Share your profile')
    box(draw, (78, 175, 362, 456), 'white')
    qr_bytes = subprocess.run(
        ['node', '--input-type=module'], cwd=ROOT, capture_output=True, check=True,
        input=b"import QRCode from 'qrcode'; process.stdout.write(await QRCode.toBuffer('https://scanme.example/amara', {width: 213, margin: 2}));",
    ).stdout
    qr = Image.open(BytesIO(qr_bytes)).convert('RGB')
    image.paste(qr, (113, 207))
    button(draw, 483, 'Copy link')
    return image


def render(name, make):
    first, second = make(False), make(True)
    first.save(OUT / f'{name}.webp', quality=86)
    command = [get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pixel_format', 'rgb24',
               '-video_size', '440x720', '-framerate', str(FPS), '-i', '-', '-an', '-c:v', 'libx264',
               '-preset', 'fast', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / f'{name}.mp4')]
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for offset in range(FRAMES):
            # Hold each screen long enough to read, then ease between them.
            mix = max(0, min(1, (offset - 37) / 13, (FRAMES - offset) / 13))
            mix = (1 - math.cos(math.pi * mix)) / 2
            frame = Image.blend(first, second, mix)
            if 27 <= offset < 40:
                draw = ImageDraw.Draw(frame, 'RGBA')
                radius = 11 + (offset - 27) * 1.45
                opacity = round(145 * (40 - offset) / 13)
                x, y = {'organiser-create': (180, 328), 'organiser-badges': (220, 473),
                        'organiser-directory': (230, 518), 'personal-profile': (220, 426),
                        'personal-mode': (220, 315), 'personal-share': (220, 505)}[name]
                draw.ellipse((x - radius, y - radius, x + radius, y + radius), outline=(33, 85, 64, opacity), width=3)
            encoder.stdin.write(frame.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError(f'Could not encode {name}')


def render_hero():
    opening = ImageOps.fit(Image.open(OUT / 'gathering.webp').convert('RGB'), SIZE, centering=(.6, .5))
    opening = ImageEnhance.Brightness(opening).enhance(.77)
    shadow = Image.new('RGBA', SIZE)
    shadow_draw = ImageDraw.Draw(shadow)
    for y in range(310, SIZE[1]):
        opacity = round(250 * ((y - 310) / 410) ** .72)
        shadow_draw.line((0, y, 440, y), fill=(7, 10, 8, opacity))
    opening = Image.alpha_composite(opening.convert('RGBA'), shadow).convert('RGB')

    def title_frame(lift):
        frame = opening.copy()
        draw = ImageDraw.Draw(frame)
        label(draw, (27, 470 + lift), 'THE GLASSHOUSE · LONDON', 15, True, '#e9ede6')
        label(draw, (25, 501 + lift), 'London Founders', 40, True, 'white')
        label(draw, (25, 548 + lift), 'Connect', 40, True, 'white')
        box(draw, (25, 615 + lift, 414, 681 + lift), '#242926', '#414742')
        label(draw, (44, 631 + lift), 'F-024', 25, True, '#dfedc1')
        label(draw, (146, 634 + lift), 'Amara Okafor', 20, True, 'white')
        return frame

    title_frame(0).save(OUT / 'hero-screen.webp', quality=86)
    captures = [ImageOps.fit(Image.open(OUT / f'event-{key}.webp').convert('RGB'), SIZE, centering=(.5, .18))
                for key in ('directory', 'profile', 'chat')]
    command = [get_ffmpeg_exe(), '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pixel_format', 'rgb24',
               '-video_size', '440x720', '-framerate', str(FPS), '-i', '-', '-an', '-c:v', 'libx264',
               '-preset', 'fast', '-crf', '23', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', str(OUT / 'hero-screen.mp4')]
    hold = 66
    fade = 13
    with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
        for shot in range(4):
            for tick in range(hold):
                current = title_frame(round(14 * max(0, 1 - tick / 24) ** 2)) if shot == 0 else captures[shot - 1]
                if tick >= hold - fade:
                    following = captures[shot] if shot < 3 else title_frame(14)
                    progress = (tick - (hold - fade)) / (fade - 1)
                    current = Image.blend(current, following, (1 - math.cos(math.pi * progress)) / 2)
                encoder.stdin.write(current.tobytes())
        encoder.stdin.close()
        if encoder.wait():
            raise RuntimeError('Could not encode hero screen')


if __name__ == '__main__':
    import sys

    if '--hero' in sys.argv:
        render_hero()
    else:
        for clip in (create, badges, directory, profile, mode, share):
            prefix = 'organiser' if clip in (create, badges, directory) else 'personal'
            render(f'{prefix}-{clip.__name__}', clip)
