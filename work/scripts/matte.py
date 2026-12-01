"""Background removal: MODNet portrait matte (ONNX) refined against a clean plate of the static wall."""
import glob, os, json, subprocess, numpy as np, cv2, onnxruntime as ort
H_, W_ = 1920, 1080
_M = glob.glob("/root/.cache/huggingface/hub/models--Xenova--modnet/snapshots/*/onnx/model.onnx")[0]
_so = ort.SessionOptions(); _so.intra_op_num_threads = int(os.environ.get("MATTE_THREADS", "2"))
_s = ort.InferenceSession(_M, _so, providers=["CPUExecutionProvider"])

def modnet(img, h=896, w=512):
    x = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32) / 127.5 - 1
    a = _s.run(None, {"input": x.transpose(2, 0, 1)[None]})[0][0, 0]
    return cv2.resize(a, (W_, H_), interpolation=cv2.INTER_LINEAR)

PLATE = "work/plate.png"
def build_plate(times):
    """Per-pixel median of frames where the person is absent -> image of the empty wall."""
    acc = []; msk = []
    for t in times:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", f"{t:.3f}", "-i", "raw/host.mp4", "-frames:v", "1",
                              "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
        img = np.frombuffer(raw, np.uint8).reshape(H_, W_, 3)
        a = cv2.dilate((modnet(img) > .05).astype(np.uint8), np.ones((41, 41), np.uint8))
        acc.append(img); msk.append(a)
    A = np.stack(acc).astype(np.float32); Mk = np.stack(msk).astype(bool)
    A[Mk] = np.nan
    plate = np.nanmedian(A, axis=0)
    hole = np.isnan(plate).any(-1)
    valid = (~hole).astype(np.float32)
    pl = np.nan_to_num(plate)
    # fill never-seen wall with a smooth normalised-convolution estimate (no dark smears)
    num = cv2.GaussianBlur(pl * valid[..., None], (0, 0), 60); den = cv2.GaussianBlur(valid, (0, 0), 60)[..., None]
    fill = num / np.maximum(den, 1e-3)
    plate = np.where(hole[..., None], fill, pl).clip(0, 255).astype(np.uint8)
    cv2.imwrite(PLATE, cv2.cvtColor(plate, cv2.COLOR_RGB2BGR))
    cv2.imwrite("work/plate_valid.png", (cv2.erode(valid, np.ones((25, 25), np.uint8)) * 255).astype(np.uint8))
    return plate

_plate = None
def plate():
    global _plate
    if _plate is None:
        _plate = (cv2.cvtColor(cv2.imread(PLATE), cv2.COLOR_BGR2RGB),
                  cv2.imread("work/plate_valid.png", 0).astype(np.float32) / 255)
    return _plate

def refine(img, a, face=None):
    P, V = plate(); P = P.astype(np.float32); I = img.astype(np.float32)
    # 1. difference key: pixels matching the empty wall are background (kills static leaks + edge spill)
    d = np.sqrt(((I - P) ** 2).sum(-1))
    diff_a = np.clip((d - 18) / 40, 0, 1)
    core = cv2.erode((a > .85).astype(np.uint8), np.ones((15, 15), np.uint8)).astype(bool)   # trust model deep inside the body
    keyed = np.minimum(a, cv2.GaussianBlur(diff_a, (0, 0), 1.2) * 1.15)
    keyed = V * keyed + (1 - V) * a          # only trust the wall key where the wall was actually seen
    a2 = np.where(core, a, keyed)
    # 1b. wall-coloured pixels (light, low-saturation) connected to the background are background too
    hsv = cv2.cvtColor(img, cv2.COLOR_RGB2HSV).astype(np.float32)
    h_, s_, v_ = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    wallish = (v_ > 110) & (s_ < 46)          # wall is near-neutral; pale skin is warmer than this
    # bottom-left corner holds the door frame + wall shadow beside the arm: key darker warm-grey tones there only
    corner = np.zeros((H_, W_), bool); corner[1450:, :330] = True
    wallish |= corner & (v_ > 70) & (s_ < 85) & (h_ >= 6) & (h_ <= 32)
    if face is not None:                       # never key inside the face region (shine, teeth, eyes)
        fx, fy, fs = face; r = fs * .75
        yy, xx = np.ogrid[:H_, :W_]; wallish &= ((xx - fx) / r) ** 2 + ((yy - fy) / (r * 1.25)) ** 2 > 1
    bgk = a2 < .1
    n, lab = cv2.connectedComponents((wallish | bgk).astype(np.uint8), connectivity=8)
    touch = np.zeros(n, bool); touch[np.unique(lab[bgk])] = True; touch[0] = False
    spill = touch[lab] & wallish & ~bgk
    a2[spill] = 0
    # 2. drop small islands not connected to the main body
    n, lab, st, _ = cv2.connectedComponentsWithStats((a2 > .5).astype(np.uint8), 8)
    if n > 2:
        keep = np.zeros(n, bool); big = st[1:, cv2.CC_STAT_AREA].max()
        keep[1:] = st[1:, cv2.CC_STAT_AREA] > big * .08
        isl = (~keep[lab]) & (lab > 0)
        a2[cv2.dilate(isl.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool)] = 0
    # 3. slight choke + soft edge
    a2 = np.clip((a2 - .18) / .78, 0, 1)
    a2 = cv2.GaussianBlur(a2, (0, 0), .9)
    # 4. edge colour: take semi-transparent pixels' colour from just inside the silhouette (no wall halo)
    m = (a2 > .97).astype(np.float32)
    Fin = cv2.GaussianBlur(I * m[..., None], (0, 0), 3.5) / np.maximum(cv2.GaussianBlur(m, (0, 0), 3.5), 1e-3)[..., None]
    w = np.clip((.97 - a2) / .5, 0, 1)[..., None] * (cv2.GaussianBlur(m, (0, 0), 3.5)[..., None] > .02)
    F = I * (1 - w) + Fin * w
    return np.clip(F, 0, 255).astype(np.uint8), a2.astype(np.float32)

if __name__ == "__main__":
    E = json.load(open("work/edl.json"))
    ts = [p["src_in"] + p["frames"] / 30 * f for L in E["lines"] for p in L["pieces"] for f in (.2, .7)]
    build_plate(ts); print("plate built from", len(ts), "frames")
