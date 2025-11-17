from flask import Flask, render_template, redirect, url_for

app = Flask(__name__)

tasks =['clean car', 'clean house', 'do home work ', 'eat', 'hello', 'chicken', 'fried', 'names', 'hello world', 'table tennis', 'eat', '\\n']

@app.route("/")
def hello_world():
    return render_template("index.html",tasks_all=tasks)


