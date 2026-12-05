"""Reads the emulator's view tree with uiautomator. `center <label>` prints the tap point of the node
whose content-desc is <label>; `centers` prints the tap point of every `target X` node; `counters` prints the counter line of every case."""
import subprocess
import sys
import xml.etree.ElementTree as ET


def tree():
    subprocess.run(['adb', 'shell', 'uiautomator', 'dump', '/sdcard/ui.xml'], check=True, capture_output=True)
    xml = subprocess.run(['adb', 'exec-out', 'cat', '/sdcard/ui.xml'], check=True, capture_output=True).stdout
    return ET.fromstring(xml)


def bounds(node):
    b = node.get('bounds')
    x1, y1, x2, y2 = [int(v) for v in b.replace('][', ',').strip('[]').split(',')]
    return (x1 + x2) // 2, (y1 + y2) // 2


cmd, arg = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None
root = tree()
if cmd == 'center':
    for node in root.iter('node'):
        if node.get('content-desc') == arg:
            print(*bounds(node))
            break
    else:
        sys.exit(f'no node labelled {arg!r}')
elif cmd == 'centers':
    for node in root.iter('node'):
        desc = node.get('content-desc') or ''
        if desc.startswith('target '):
            print(desc[7:], *bounds(node))
elif cmd == 'counters':
    for node in root.iter('node'):
        desc = node.get('content-desc') or ''
        if len(desc) > 2 and desc[1:3] == ': ' and desc[0] in 'ABCDEFG':
            print('  ' + desc)
