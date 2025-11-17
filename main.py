with open("tasks.txt") as file:
    tasks_file = file.readlines()
print(tasks_file)
# clean the list keep only task not \n
tasks = tasks_file[1:]
print(tasks)
for i in range(len(tasks)):
    tasks[i] = tasks[i].strip("-\n")

print(tasks)

x = input("add a new tasks")
tasks.append(x)
print(tasks)


y = int( input("write the position of task you want ot remvoe -1 not remove") )
if y !=-1 :
    del tasks[y]


# after updating task how to save back to tasks  to keep data
s = 'tasks\n'
for i in tasks:
    s +="-"+ i  + "\n"
print(s)

with open("tasks.txt","w") as file: 
    file.write(s)