from flask import Flask, render_template, request, redirect, url_for, jsonify
from uuid import uuid4

app = Flask(__name__)

# In-memory task store. Each task is a dict: {id, text, completed}
tasks = []


def find_task(task_id):
    for t in tasks:
        if t["id"] == task_id:
            return t
    return None


@app.route("/")
def hello_world():
    return render_template("index.html", tasks_all=tasks)


@app.route("/add", methods=["POST"])
def add():
    new_text = request.form.get("task_input_from_html") or request.json and request.json.get("text")
    if not new_text:
        return redirect(url_for("hello_world"))
    task = {"id": str(uuid4()), "text": new_text, "completed": False}
    tasks.append(task)
    # If JS posted JSON, return JSON; otherwise redirect back for form fallback
    if request.is_json:
        return jsonify(task), 201
    return redirect(url_for("hello_world"))


@app.route("/remove/<task_id>", methods=["POST"])
def remove_item(task_id):
    t = find_task(task_id)
    if t:
        tasks.remove(t)
    if request.is_json:
        return jsonify({"removed": task_id})
    return redirect(url_for("hello_world"))


@app.route("/toggle/<task_id>", methods=["POST"])
def toggle_task(task_id):
    t = find_task(task_id)
    if t:
        t["completed"] = not t.get("completed", False)
    if request.is_json:
        return jsonify(t or {}), 200
    return redirect(url_for("hello_world"))


@app.route("/edit/<task_id>", methods=["POST"])
def edit_task(task_id):
    new_text = request.form.get("task_text") or (request.json and request.json.get("text"))
    t = find_task(task_id)
    if t and new_text is not None:
        t["text"] = new_text
    if request.is_json:
        return jsonify(t or {}), 200
    return redirect(url_for("hello_world"))


@app.route("/clear_completed", methods=["POST"])
def clear_completed():
    global tasks
    tasks = [t for t in tasks if not t.get("completed")]
    if request.is_json:
        return jsonify({"cleared": True}), 200
    return redirect(url_for("hello_world"))


@app.route("/api/tasks", methods=["GET"])
def api_tasks():
    return jsonify(tasks)
